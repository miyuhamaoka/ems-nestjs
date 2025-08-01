# 🚨 修正が必要な課題一覧

このドキュメントでは、現在のシステムで修正が必要な具体的な課題を詳しく説明します。

## 🔴 Critical Issues (必須修正)

### 1. 出勤管理機能の実装不備

**ファイル**: `backend/src/attendance/attendance.service.ts`

#### 問題点:
- **clockIn メソッド**: 重複チェックが機能しない
- **clockOut メソッド**: バリデーションとエラーハンドリングが不完全
- **getMonthlyReport メソッド**: 完全に未実装

#### 修正すべき箇所:

```typescript
// 現在のバグのあるコード (clockIn)
const existingAttendance = await this.attendanceRepository.findOne({
  where: {
    employeeId,
    // date: new Date(today), // この行がコメントアウトされている
  },
});
```

**期待される修正**:
1. 同日の出勤記録の重複チェックを正しく実装
2. 従業員の存在チェックを追加
3. 適切なエラーハンドリングを実装
4. 月次レポート機能を完全実装

### 2. 従業員検索機能のバグ

**ファイル**: `backend/src/employees/employees.service.ts`

#### 問題点:
- 部分一致検索が完全一致になっている
- ページネーションの計算が間違っている
- ソート機能が実装されていない

#### 修正すべき箇所:

```typescript
// バグのあるコード
if (search) {
  queryBuilder.andWhere(
    '(employee.firstName = :search OR employee.lastName = :search)',
    { search: search } // LIKE演算子と%が不足
  );
}

// ページネーションの計算が間違っている
const skip = page * limit; // 正しくは (page - 1) * limit
const totalPages = totalItems / limit; // Math.ceilが不足
```

**期待される修正**:
1. LIKE演算子を使った部分一致検索の実装
2. 正しいページネーション計算
3. ソート機能の実装
4. position検索の実装

### 3. フロントエンド認証状態管理の不備

**ファイル**: `frontend/src/contexts/AuthContext.js`

#### 問題点:
- トークンの有効期限チェックが未実装
- 認証エラー時のログアウト処理が無効化されている
- ログアウト時のクリーンアップが不完全

#### 修正すべき箇所:

```javascript
// バグのあるコード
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

const logout = () => {
  localStorage.removeItem('token');
  // axios.defaults.headers.common['Authorization'] の削除が未実装
  setUser(null);
};
```

**期待される修正**:
1. トークンの有効期限チェック機能
2. 認証エラー時の自動ログアウト
3. 完全なクリーンアップ処理
4. トークンの自動更新機能（ボーナス）

## 🟡 Important Issues (推奨修正)

### 4. 部署管理のバリデーション不備

**ファイル**: `backend/src/departments/departments.service.ts`

#### 問題点:
- 部署名の重複チェックが無効化されている
- 部署削除時の従業員チェックが未実装

#### 修正すべき箇所:

```typescript
// 重複チェックが無効化されている
// if (existingDepartment) {
//   throw new DuplicateDepartmentNameException(name);
// }

// 従業員チェックが未実装
// const activeEmployeeCount = department.employees?.filter(emp => emp.isActive).length || 0;
// if (activeEmployeeCount > 0) {
//   throw new DepartmentHasEmployeesException(id, activeEmployeeCount);
// }
```

**期待される修正**:
1. 大文字小文字を区別しない重複チェック
2. 部署削除前の従業員存在チェック
3. 適切なエラーメッセージの実装

### 5. エラーハンドリングの改善

**ファイル**: `frontend/src/components/ErrorBoundary.js`

#### 問題点:
- ホームに戻るボタンが未実装
- エラー詳細の表示が不十分
- リトライ機能が不完全

#### 修正すべき箇所:

```javascript
// 未実装の機能
// handleGoHome = () => {
//   window.location.href = '/';
// };

// ホームに戻るボタンがコメントアウト
// <button 
//   className="btn btn-outline-secondary"
//   onClick={this.handleGoHome}
// >
//   <i className="bi bi-house me-1"></i>
//   ホームに戻る
// </button>
```

**期待される修正**:
1. ホームに戻る機能の実装
2. エラー詳細表示の改善
3. リトライ機能の完全実装
4. エラー報告機能（ボーナス）

## 📋 修正の進め方

### Step 1: 環境セットアップ
```bash
# データベースセットアップ
./setup-database.sh

# 依存関係インストール
npm run install:all

# サーバー起動
./start-servers.sh
```

### Step 2: 現状確認
```bash
# テスト実行
npm run test

# 品質チェック
npm run qa:full
```

### Step 3: 修正実装
1. Critical Issuesから順番に修正
2. 各修正後にテストを実行
3. 新しい機能のテストを追加

### Step 4: 品質確認
```bash
# 統合テスト
npm run qa:integration

# 全体品質チェック
npm run qa:full
```

## 🎯 成功基準

### 必須基準
- [ ] すべてのCritical Issuesが修正されている
- [ ] `npm run test` がすべて通る
- [ ] `npm run qa:integration` が80%以上のスコア

### 推奨基準
- [ ] Important Issuesも修正されている
- [ ] `npm run qa:full` が85%以上のスコア
- [ ] 新機能のテストが追加されている

## 💡 実装のヒント

### TypeORMクエリ
```typescript
// 部分一致検索
where: {
  firstName: Like(`%${searchTerm}%`)
}

// 日付範囲検索
where: {
  date: Between(startDate, endDate)
}
```

### React状態管理
```javascript
// useEffectでの初期化
useEffect(() => {
  const checkAuth = async () => {
    // 認証チェックロジック
  };
  checkAuth();
}, []);
```

### エラーハンドリング
```typescript
try {
  // 処理
} catch (error) {
  if (error instanceof SpecificException) {
    throw error;
  }
  throw new GenericException('処理中にエラーが発生しました');
}
```

## 📚 参考資料

- [NestJS Exception Filters](https://docs.nestjs.com/exception-filters)
- [TypeORM Query Builder](https://typeorm.io/select-query-builder)
- [React Error Boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)
- [JWT Token Management](https://jwt.io/introduction)

---

**頑張って修正してください！** 🚀

質問があれば遠慮なく聞いてくださいね。