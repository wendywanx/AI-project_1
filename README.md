# 安全区域协同管理（骨架）

## 技术栈
- 微信小程序原生
- 云开发（数据库 + 云函数）
- Vant Weapp

## 数据库
请在云开发数据库中创建集合：`AccessRecords`，字段建议参考：`database/AccessRecords.schema.json`。

## 云函数
- `processTask`
  - `action=ocrIdentify`：接收门岗拍照的 `fileID`，调用 OCR 并返回识别后的表单字段。
  - `action=generateExcel`：读取 `AccessRecords`，生成 CSV（Excel 可打开）并返回 `fileID`。

## 页面
- `pages/gate`：拍照 -> 压缩上传 -> OCR -> 自动填表 -> 提交。
- `pages/core`：待入人员列表 -> 点击核销 -> 手写签名 -> 压缩上传 -> 更新状态。
- `pages/admin`：一键生成导出文件并 `wx.openDocument` 预览。

## 说明
- 所有上传图片均走 `utils/image.js` 的压缩流程。
- 关键异步流程均包含 `wx.showLoading / wx.hideLoading`。
