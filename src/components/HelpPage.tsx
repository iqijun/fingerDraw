import { Link } from 'react-router-dom'

/**
 * 帮助页面组件
 * 提供使用说明、手势指南和常见问题解答
 */
function HelpPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center space-x-4">
          <Link 
            to="/" 
            className="text-gray-600 hover:text-gray-900"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">帮助</h1>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* 快速开始 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">快速开始</h2>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">启动摄像头</h3>
                  <p className="text-gray-600">点击"启动摄像头"按钮，允许浏览器访问您的摄像头</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">调整位置</h3>
                  <p className="text-gray-600">将手放在摄像头前，确保手部清晰可见</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">开始绘图</h3>
                  <p className="text-gray-600">使用食指进行绘图，系统会自动识别您的手势</p>
                </div>
              </div>
            </div>
          </div>

          {/* 手势指南 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">手势指南</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      ✏️
                    </div>
                    <h3 className="font-medium text-gray-900">绘图手势</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    伸出食指，其他手指收起。移动食指在画布上绘制线条。
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      🧽
                    </div>
                    <h3 className="font-medium text-gray-900">擦除手势</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    握拳状态，在需要擦除的区域移动。
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      ✋
                    </div>
                    <h3 className="font-medium text-gray-900">暂停手势</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    张开手掌，五指伸直。用于暂停绘图操作。
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      👌
                    </div>
                    <h3 className="font-medium text-gray-900">确认手势</h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    拇指和食指形成圆圈，其他手指伸直。用于确认操作。
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 使用技巧 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">使用技巧</h2>
            
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">💡 光线条件</h3>
                <p className="text-blue-800 text-sm">
                  确保有充足的光线，避免背光或过暗的环境，这样可以提高手势识别的准确性。
                </p>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-medium text-green-900 mb-2">🎯 手势清晰</h3>
                <p className="text-green-800 text-sm">
                  保持手势清晰明确，避免手指重叠或模糊的动作，这样系统能更好地识别您的意图。
                </p>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-medium text-yellow-900 mb-2">📏 适当距离</h3>
                <p className="text-yellow-800 text-sm">
                  保持手部距离摄像头30-60厘米，太近或太远都会影响识别效果。
                </p>
              </div>
              
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-medium text-purple-900 mb-2">⚡ 动作平稳</h3>
                <p className="text-purple-800 text-sm">
                  绘图时保持动作平稳，避免过快的移动，这样可以画出更流畅的线条。
                </p>
              </div>
            </div>
          </div>

          {/* 常见问题 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">常见问题</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Q: 摄像头无法启动怎么办？</h3>
                <p className="text-gray-600 text-sm">
                  A: 请检查浏览器权限设置，确保允许网站访问摄像头。如果仍有问题，请尝试刷新页面或重启浏览器。
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Q: 手势识别不准确怎么办？</h3>
                <p className="text-gray-600 text-sm">
                  A: 请确保光线充足，手部清晰可见。您也可以在设置页面调整识别灵敏度和置信度参数。
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Q: 如何保存我的绘图作品？</h3>
                <p className="text-gray-600 text-sm">
                  A: 点击画布下方的"保存图片"按钮，系统会自动下载您的作品到本地。
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Q: 可以调整画笔大小和颜色吗？</h3>
                <p className="text-gray-600 text-sm">
                  A: 可以的！使用右侧工具栏可以选择不同的颜色和画笔大小。您也可以在设置页面修改默认值。
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Q: 支持哪些浏览器？</h3>
                <p className="text-gray-600 text-sm">
                  A: 推荐使用Chrome、Firefox、Safari或Edge的最新版本，这些浏览器对WebRTC和MediaPipe有更好的支持。
                </p>
              </div>
            </div>
          </div>

          {/* 联系支持 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">需要更多帮助？</h2>
            
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <p className="text-gray-600 mb-4">
                如果您遇到其他问题或有改进建议，欢迎联系我们。
              </p>
              <div className="flex justify-center space-x-4">
                <button className="btn-primary">
                  反馈问题
                </button>
                <button className="btn-secondary">
                  查看更新
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default HelpPage