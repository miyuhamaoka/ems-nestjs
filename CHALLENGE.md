# 従業員管理システム開発チャレンジ 🚀

## 概要

このプロジェクトは、NestJS + React を使用した従業員管理システムの開発課題です。
基本的な構造は実装済みですが、**重要な機能の一部が未完成**になっています。

あなたの任務は、以下の未完成機能を実装して、完全に動作するシステムを完成させることです。

## 🎯 課題レベル

**対象**: 中級〜上級エンジニア  
**推定作業時間**: 8-12時間  
**技術スタック**: NestJS, React, TypeScript, PostgreSQL, Jest

## 📋 未完成機能一覧

### 🔴 Critical Issues (必須修正)

#### 1. 出勤管理機能の実装不備
**ファイル**: `backend/src/attendance/attendance.service.ts`
**問題**: 
- 出勤時刻の重複チェックが未実装
- 退勤処理のビジネスロジックが不完全
- 月次集計機能が未実装

**期待される実装**:
```typescript
// 以下のメソッドを完成させてください
async clockIn(employeeId: number): Promise<AttendanceResponseDto>
async clockOut(employeeId: number): Promise<AttendanceResponseDto>
async getMonthlyReport(employeeId: number, year: number, month: number): Promise<any>
```

#### 2. 従業員検索機能のバグ
**ファイル**: `backend/src/employees/employees.service.ts`
**問題**:
- 検索クエリが部分一致で動作しない
- ページネーションの計算が間違っている
- ソート機能が実装されていない

#### 3. フロントエンド認証状態管理の不備
**ファイル**: `frontend/src/contexts/AuthContext.js`
**問題**:
- トークンの自動更新機能が未実装
- ログアウト時のクリーンアップが不完全
- 認証エラーハンドリングが不十分

### 🟡 Important Issues (推奨修正)

#### 4. 部署管理のバリデーション不備
**ファイル**: `backend/src/departments/departments.service.ts`
**問題**:
- 部署削除時の従業員チェックが未実装
- 部署名の重複チェックが不完全

#### 5. エラーハンドリングの改善
**ファイル**: `frontend/src/components/ErrorBoundary.js`
**問題**:
- エラー詳細の表示が不十分
- リトライ機能が未実装

#### 6. テストカバレッジの向上
**問題**:
- 重要なサービスクラスのテストが不足
- E2Eテストのシナリオが不完全

## 🛠️ 実装ガイド

### セットアップ

```bash
# PostgreSQLデータベースのセットアップ
./setup-database.sh

# 依存関係のインストール
npm run install:all

# 開発サーバーの起動
./start-servers.sh

# または手動起動
npm run dev
```

### 開発の進め方

1. **現状把握**: まず既存のコードを読んで理解する
2. **テスト実行**: `npm run test` で現在のテスト状況を確認
3. **機能実装**: 上記の未完成機能を順番に実装
4. **テスト追加**: 実装した機能のテストを作成
5. **品質確認**: `npm run qa:full` で品質チェック

### 実装のヒント

#### 出勤管理機能
```typescript
// ヒント: 同日の出勤記録をチェック
const existingRecord = await this.attendanceRepository.findOne({
  where: {
    employeeId,
    clockInTime: Between(startOfDay, endOfDay)
  }
});
```

#### 検索機能
```typescript
// ヒント: TypeORMのLikeオペレーターを使用
where: {
  firstName: Like(`%${searchTerm}%`)
}
```

#### 認証状態管理
```javascript
// ヒント: useEffectでトークンの有効性をチェック
useEffect(() => {
  const checkTokenValidity = () => {
    // トークンの有効期限をチェック
  };
}, []);
```

## 📝 提出要件

### 必須項目
- [ ] すべてのCritical Issuesが修正されている
- [ ] 新しく追加した機能のテストが作成されている
- [ ] `npm run test` がすべて通る
- [ ] `npm run qa:integration` が80%以上のスコア

### 推奨項目
- [ ] Important Issuesも修正されている
- [ ] コードにコメントが適切に追加されている
- [ ] `npm run qa:full` が85%以上のスコア
- [ ] 追加機能の設計ドキュメントが作成されている

## 🎓 学習ポイント

この課題を通して以下のスキルが身につきます：

### バックエンド開発
- NestJSのサービス層設計
- TypeORMを使ったデータベース操作
- DTOとバリデーションの実装
- ビジネスロジックの実装

### フロントエンド開発
- React Contextを使った状態管理
- エラーハンドリングの実装
- 認証フローの実装
- ユーザビリティの向上

### テスト・品質管理
- ユニットテストの作成
- E2Eテストの実装
- テストカバレッジの向上
- 品質メトリクスの理解

## 🚨 よくある問題と解決方法

### データベース接続エラー
```bash
# PostgreSQLが起動していることを確認
sudo service postgresql start

# 環境変数を確認
cat backend/.env
```

### フロントエンドのビルドエラー
```bash
# node_modulesを再インストール
cd frontend && rm -rf node_modules && npm install
```

### テストの失敗
```bash
# テストデータベースをリセット
NODE_ENV=test npm run db:reset
```

## 📚 参考資料

- [NestJS Documentation](https://docs.nestjs.com/)
- [React Documentation](https://react.dev/)
- [TypeORM Documentation](https://typeorm.io/)
- [Jest Testing Framework](https://jestjs.io/)

## 🏆 評価基準

| 項目 | 配点 | 評価ポイント |
|------|------|-------------|
| 機能実装 | 40% | 要求された機能が正しく動作する |
| コード品質 | 25% | 可読性、保守性、設計の良さ |
| テスト | 20% | テストカバレッジと品質 |
| エラーハンドリング | 10% | 適切な例外処理とユーザビリティ |
| ドキュメント | 5% | コメントと設計ドキュメント |

## 💡 ボーナス課題

余裕がある場合は、以下の追加機能にもチャレンジしてみてください：

1. **リアルタイム通知機能**: WebSocketを使った出勤通知
2. **データエクスポート機能**: 出勤データのCSVエクスポート
3. **ダッシュボード改善**: チャートライブラリを使った可視化
4. **モバイル対応**: レスポンシブデザインの改善
5. **パフォーマンス最適化**: 大量データの処理最適化

---

**頑張って実装してください！質問があれば遠慮なく聞いてくださいね。** 🚀