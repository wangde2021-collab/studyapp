# StudyApp - 学习助手

## 功能
1. 学习计时器 - 记录学习时长
2. 课程表 - 管理每周课程
3. 学习计划 - 制定并完成学习计划
4. 单机斗地主 - 经典扑克游戏

## 安装到手机

### 方法1：直接用浏览器打开（推荐）
1. 将 D:\StudyApp\ 目录下的所有文件复制U盘或传到手机
2. 在手机上用 Chrome/Firefox 打开 index.html
3. 添加到主屏幕即可

### 方法2：用 Web 服务器托管
1. 在电脑上运行 Python 的 HTTP 服务器：
   `
   cd D:\StudyApp
   python -m http.server 8080
   `
2. 手机浏览器访问 http://电脑IP:8080

### 方法3：构建 APK
需要安装 Android Studio 后运行：
`
npm install
npx expo start --android
`

## 文件说明
- index.html - 主页面
- pp.js - 主要逻辑（计时器/课表/计划）
- ddz.js - 斗地主游戏
- style.css - 样式