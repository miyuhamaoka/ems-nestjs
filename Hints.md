# 💡 実装ヒント集

このファイルでは、課題を解決するための具体的なヒントとコード例を提供します。

## 🔴 Critical Issues の解決ヒント

### 1. 出勤管理機能の修正

#### 1.1 clockIn メソッドの修正

**問題**: 重複チェックが機能しない

```typescript
// ❌ 現在のバグのあるコード
const existingAttendance = await this.attendanceRepository.findOne({
  where: {
    employeeId,
    // date: new Date(today), // この行がコメントアウトされている
  },
});

// ✅ 修正版
async clockIn(clockInDto: ClockInDto): Promise<Attendance> {
  const { employeeId, notes } = clockInDto;
  const today = new Date().toISOString().split('T')[0];

  // 1. 従業員の存在チェック
  const employee = await this.employeeRepository.findOne({
    where: { id: employeeId, isActive: true },
  });

  if (!employee) {
    throw new EmployeeNotFoundException(employeeId);
  }

  // 2. 同日の出勤記録の重複チェック
  const existingAttendance = await this.attendanceRepository.findOne({
    where: {
      employeeId,
      date: new Date(today), // 日付条件を追加
    },
  });

  if (existingAttendance && existingAttendance.clockIn) {
    throw new AlreadyClockedInException(employeeId, today);
  }

  // 3. 新しい出勤記録の作成
  const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);

  if (existingAttendance) {
    // 既存レコードを更新
    existingAttendance.clockIn = currentTime;
    existingAttendance.status = AttendanceStatus.PRESENT;
    if (notes) existingAttendance.notes = notes;
    return this.attendanceRepository.save(existingAttendance);
  } else {
    // 新規レコードを作成
    return this.create({
      employeeId,
      date: today,
      clockIn: currentTime,
      status: AttendanceStatus.PRESENT,
      notes,
    });
  }
}
```

#### 1.2 clockOut メソッドの修正

**問題**: バリデーションとエラーハンドリングが不完全

```typescript
// ✅ 修正版
async clockOut(clockOutDto: ClockOutDto): Promise<Attendance> {
  const { employeeId, notes } = clockOutDto;
  const today = new Date().toISOString().split('T')[0];

  // 1. 今日の出勤記録を取得
  const attendance = await this.attendanceRepository.findOne({
    where: {
      employeeId,
      date: new Date(today),
    },
  });

  // 2. 出勤記録の存在チェック
  if (!attendance) {
    throw new AttendanceNotFoundException(0);
  }

  // 3. 既に退勤済みかのチェック
  if (attendance.clockOut) {
    throw new AlreadyClockedOutException(employeeId, today);
  }

  // 4. 出勤していない場合のチェック
  if (!attendance.clockIn) {
    throw new ClockOutWithoutClockInException(employeeId, today);
  }

  // 5. 退勤時刻の設定と労働時間の計算
  const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
  attendance.clockOut = currentTime;
  attendance.hoursWorked = this.calculateHoursWorked(attendance.clockIn, currentTime);
  
  if (notes) {
    attendance.notes = attendance.notes ? `${attendance.notes}; ${notes}` : notes;
  }

  return this.attendanceRepository.save(attendance);
}
```

#### 1.3 getMonthlyReport メソッドの実装

**問題**: 完全に未実装

```typescript
// ✅ 実装版
async getMonthlyReport(employeeId: number, year: number, month: number): Promise<{
  employee: Employee;
  year: number;
  month: number;
  workingDays: number;
  attendanceRecords: Attendance[];
  summary: {
    presentDays: number;
    absentDays: number;
    lateDays: number;
    halfDays: number;
    totalHoursWorked: number;
    averageHoursPerDay: number;
    attendanceRate: number;
  };
}> {
  // 1. 従業員の存在チェック
  const employee = await this.employeeRepository.findOne({
    where: { id: employeeId, isActive: true },
  });

  if (!employee) {
    throw new EmployeeNotFoundException(employeeId);
  }

  // 2. 指定月の日付範囲を計算
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0); // 月の最終日

  // 3. 出勤データを取得
  const attendanceRecords = await this.attendanceRepository.find({
    where: {
      employeeId,
      date: Between(startDate, endDate),
    },
    order: { date: 'ASC' },
  });

  // 4. 労働日数を計算（土日を除く）
  const workingDays = this.calculateWorkingDays(startDate, endDate);

  // 5. 統計情報を計算
  const presentDays = attendanceRecords.filter(a => a.status === AttendanceStatus.PRESENT).length;
  const absentDays = attendanceRecords.filter(a => a.status === AttendanceStatus.ABSENT).length;
  const lateDays = attendanceRecords.filter(a => a.status === AttendanceStatus.LATE).length;
  const halfDays = attendanceRecords.filter(a => a.status === AttendanceStatus.HALF_DAY).length;

  const totalHoursWorked = attendanceRecords
    .filter(a => a.hoursWorked !== null && a.hoursWorked !== undefined)
    .reduce((sum, a) => sum + Number(a.hoursWorked), 0);

  const averageHoursPerDay = attendanceRecords.length > 0 ? totalHoursWorked / attendanceRecords.length : 0;
  const attendanceRate = workingDays > 0 ? (presentDays + halfDays * 0.5) / workingDays * 100 : 0;

  return {
    employee,
    year,
    month,
    workingDays,
    attendanceRecords,
    summary: {
      presentDays,
      absentDays,
      lateDays,
      halfDays,
      totalHoursWorked: Math.round(totalHoursWorked * 100) / 100,
      averageHoursPerDay: Math.round(averageHoursPerDay * 100) / 100,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
    },
  };
}

// ヘルパーメソッド
private calculateWorkingDays(startDate: Date, endDate: Date): number {
  let workingDays = 0;
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    // 土日を除く（土曜日 = 6, 日曜日 = 0）
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      workingDays++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return workingDays;
}
```

### 2. 従業員検索機能の修正

#### 2.1 部分一致検索の実装

**問題**: 完全一致検索になっている

```typescript
// ❌ バグのあるコード
if (search) {
  queryBuilder.andWhere(
    '(employee.firstName = :search OR employee.lastName = :search)',
    { search: search } // LIKE演算子と%が不足
  );
}

// ✅ 修正版
if (search) {
  queryBuilder.andWhere(
    '(LOWER(employee.firstName) LIKE LOWER(:search) OR LOWER(employee.lastName) LIKE LOWER(:search) OR LOWER(employee.email) LIKE LOWER(:search))',
    { search: `%${search}%` } // %を追加して部分一致に
  );
}
```

#### 2.2 ページネーションの修正

**問題**: 計算が間違っている

```typescript
// ❌ バグのあるコード
const skip = page * limit; // 間違った計算
const totalPages = totalItems / limit; // Math.ceilが不足

// ✅ 修正版
const skip = (page - 1) * limit; // 正しい計算
const totalPages = Math.ceil(totalItems / limit); // Math.ceilを追加
```

#### 2.3 ソート機能の実装

**問題**: ソート機能が未実装

```typescript
// ✅ 実装版
// ソート機能を追加
if (sortBy && sortOrder) {
  queryBuilder.orderBy(`employee.${sortBy}`, sortOrder);
} else {
  queryBuilder.orderBy('employee.firstName', 'ASC'); // デフォルトソート
}
```

#### 2.4 position検索の実装

**問題**: position検索が未実装

```typescript
// ✅ 実装版
if (position) {
  queryBuilder.andWhere('LOWER(employee.position) LIKE LOWER(:position)', { 
    position: `%${position}%` 
  });
}
```

### 3. 認証状態管理の修正

#### 3.1 fetchProfile エラーハンドリング

**問題**: 認証エラー時のログアウト処理が無効化されている

```javascript
// ❌ バグのあるコード
const fetchProfile = async () => {
  try {
    const response = await axios.get('/auth/profile');
    setUser(response.data);
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    // logout(); // この行がコメントアウトされている
  } finally {
    setLoading(false);
  }
};

// ✅ 修正版
const fetchProfile = async () => {
  try {
    const response = await axios.get('/auth/profile');
    setUser(response.data.data || response.data); // データ構造に応じて調整
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    // 認証エラーの場合は自動ログアウト
    if (error.response && error.response.status === 401) {
      logout();
    }
  } finally {
    setLoading(false);
  }
};
```

#### 3.2 logout 処理の完全実装

**問題**: クリーンアップが不完全

```javascript
// ❌ バグのあるコード
const logout = () => {
  localStorage.removeItem('token');
  // axios.defaults.headers.common['Authorization'] の削除が未実装
  setUser(null);
};

// ✅ 修正版
const logout = () => {
  // トークンをローカルストレージから削除
  localStorage.removeItem('token');
  
  // axiosのデフォルトヘッダーからAuthorizationを削除
  delete axios.defaults.headers.common['Authorization'];
  
  // ユーザー状態をクリア
  setUser(null);
  
  // 必要に応じて他の状態もクリア
  setLoading(false);
};
```

#### 3.3 トークン有効期限チェック

**問題**: トークンの有効期限チェックが未実装

```javascript
// ✅ 実装版
const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    return true;
  }
};

useEffect(() => {
  const token = localStorage.getItem('token');
  if (token && !isTokenExpired(token)) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    fetchProfile();
  } else {
    // トークンが期限切れの場合はクリア
    if (token) {
      localStorage.removeItem('token');
    }
    setLoading(false);
  }
}, []);
```

## 🟡 Important Issues の解決ヒント

### 4. 部署管理のバリデーション修正

#### 4.1 部署名重複チェックの実装

**問題**: 重複チェックが無効化されている

```typescript
// ✅ 修正版
async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
  const { name, description } = createDepartmentDto;

  // 大文字小文字を区別しない重複チェック
  const trimmedName = name.trim();
  const existingDepartment = await this.departmentRepository
    .createQueryBuilder('department')
    .where('LOWER(TRIM(department.name)) = LOWER(:name)', { name: trimmedName })
    .andWhere('department.isActive = :isActive', { isActive: true })
    .getOne();

  if (existingDepartment) {
    throw new DuplicateDepartmentNameException(trimmedName);
  }

  const department = this.departmentRepository.create({
    name: trimmedName,
    description: description?.trim(),
  });

  return this.departmentRepository.save(department);
}
```

#### 4.2 部署削除時の従業員チェック

**問題**: 従業員チェックが未実装

```typescript
// ✅ 修正版
async remove(id: number): Promise<void> {
  const department = await this.findOne(id);
  
  // 所属従業員の存在チェック
  const activeEmployeeCount = await this.employeeRepository.count({
    where: { departmentId: id, isActive: true },
  });

  if (activeEmployeeCount > 0) {
    throw new DepartmentHasEmployeesException(id, activeEmployeeCount);
  }
  
  // ソフト削除
  department.isActive = false;
  await this.departmentRepository.save(department);
}
```

### 5. エラーハンドリングの改善

#### 5.1 ホームに戻る機能の実装

**問題**: ホームに戻るボタンが未実装

```javascript
// ✅ 修正版
class ErrorBoundary extends React.Component {
  // ... 既存のコード

  handleGoHome = () => {
    // React Routerを使用している場合
    window.location.href = '/';
    // または
    // this.props.history.push('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="container-fluid py-5">
          {/* ... 既存のUI */}
          <div className="d-flex gap-2 justify-content-center">
            <button 
              className="btn btn-primary"
              onClick={this.handleReload}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              ページを再読み込み
            </button>
            <button 
              className="btn btn-outline-secondary"
              onClick={this.handleGoHome}
            >
              <i className="bi bi-house me-1"></i>
              ホームに戻る
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

#### 5.2 エラー詳細表示の改善

```javascript
// ✅ 改善版
render() {
  if (this.state.hasError) {
    return (
      <div className="container-fluid py-5">
        {/* ... 既存のUI */}
        
        {/* エラー詳細の表示改善 */}
        {process.env.NODE_ENV === 'development' && this.state.error && (
          <div className="alert alert-warning text-start mb-4">
            <h6>開発者向け情報:</h6>
            <details>
              <summary className="mb-2">エラー詳細</summary>
              <div className="mb-2">
                <strong>エラーメッセージ:</strong>
                <pre className="small text-muted mt-1">
                  {this.state.error.toString()}
                </pre>
              </div>
              <div>
                <strong>スタックトレース:</strong>
                <pre className="small text-muted mt-1">
                  {this.state.errorInfo?.componentStack}
                </pre>
              </div>
            </details>
          </div>
        )}
        
        {/* 本番環境用のユーザーフレンドリーなメッセージ */}
        {process.env.NODE_ENV === 'production' && (
          <div className="alert alert-info mb-4">
            <h6>トラブルシューティング:</h6>
            <ul className="mb-0">
              <li>ブラウザのキャッシュをクリアしてください</li>
              <li>しばらく時間をおいてから再度お試しください</li>
              <li>問題が続く場合は管理者にお問い合わせください</li>
            </ul>
          </div>
        )}
      </div>
    );
  }

  return this.props.children;
}
```

## 🧪 テスト実装のヒント

### テストの基本構造

```typescript
// ✅ テストの例
describe('AttendanceService', () => {
  let service: AttendanceService;
  let mockAttendanceRepository: jest.Mocked<Repository<Attendance>>;
  let mockEmployeeRepository: jest.Mocked<Repository<Employee>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        {
          provide: getRepositoryToken(Attendance),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Employee),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
    mockAttendanceRepository = module.get(getRepositoryToken(Attendance));
    mockEmployeeRepository = module.get(getRepositoryToken(Employee));
  });

  describe('clockIn', () => {
    it('should successfully clock in when valid', async () => {
      // Arrange
      const mockEmployee = { id: 1, firstName: 'John', lastName: 'Doe', isActive: true };
      const mockAttendance = {
        id: 1,
        employeeId: 1,
        date: new Date('2024-01-15'),
        clockIn: '09:00',
        status: AttendanceStatus.PRESENT,
      };

      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee as Employee);
      mockAttendanceRepository.findOne.mockResolvedValue(null);
      mockAttendanceRepository.create.mockReturnValue(mockAttendance as Attendance);
      mockAttendanceRepository.save.mockResolvedValue(mockAttendance as Attendance);

      // Act
      const result = await service.clockIn({ employeeId: 1 });

      // Assert
      expect(result).toEqual(mockAttendance);
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isActive: true },
      });
      expect(mockAttendanceRepository.findOne).toHaveBeenCalled();
    });

    it('should throw error when employee not found', async () => {
      // Arrange
      mockEmployeeRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.clockIn({ employeeId: 999 })).rejects.toThrow(
        EmployeeNotFoundException,
      );
    });

    it('should throw error when already clocked in', async () => {
      // Arrange
      const mockEmployee = { id: 1, firstName: 'John', lastName: 'Doe', isActive: true };
      const existingAttendance = {
        id: 1,
        employeeId: 1,
        date: new Date('2024-01-15'),
        clockIn: '08:30',
        status: AttendanceStatus.PRESENT,
      };

      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee as Employee);
      mockAttendanceRepository.findOne.mockResolvedValue(existingAttendance as Attendance);

      // Act & Assert
      await expect(service.clockIn({ employeeId: 1 })).rejects.toThrow(
        AlreadyClockedInException,
      );
    });
  });
});
```

## 🔧 デバッグのヒント

### 1. ログの活用

```typescript
// デバッグ用のログを追加
console.log('Debug: clockIn called with', { employeeId, notes });
console.log('Debug: existing attendance found', existingAttendance);
```

### 2. TypeORMクエリのデバッグ

```typescript
// クエリビルダーのSQLを確認
const query = queryBuilder.getSql();
console.log('Generated SQL:', query);
```

### 3. フロントエンドのデバッグ

```javascript
// React DevToolsを使用
console.log('Auth state:', { user, loading });

// ネットワークタブでAPIリクエストを確認
// ブラウザのコンソールでエラーを確認
```

## 📚 参考資料

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)

---

**これらのヒントを参考に、課題を解決してください！** 🚀

困ったときは、エラーメッセージをよく読んで、ログを確認することが重要です。