import { useState } from 'react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

/**
 * 帮助页面组件
 * 提供使用教程、手势指南和常见问题解答
 */
export function Help() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'tutorial' | 'gestures' | 'faq'>('tutorial')
  const [currentStep, setCurrentStep] = useState(0)

  // 教程步骤
  const tutorialSteps = [
    {
      title: '欢迎使用手势绘图',
      content: '这是一个基于手势识别的绘图应用，您可以通过手势在空中绘画。',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=welcome%20screen%20with%20hand%20gesture%20drawing%20app%20interface%2C%20modern%20UI%20design&image_size=landscape_4_3'
    },
    {
      title: '启动摄像头',
      content: '首先需要允许浏览器访问您的摄像头，然后点击"启动摄像头"按钮。',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=camera%20permission%20dialog%20and%20start%20camera%20button%20interface&image_size=landscape_4_3'
    },
    {
      title: '开启手势识别',
      content: '摄像头启动后，点击"开启手势识别"按钮开始检测您的手部动作。',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=hand%20gesture%20recognition%20interface%20with%20detection%20overlay&image_size=landscape_4_3'
    },
    {
      title: '选择绘图工具',
      content: '在工具栏中选择画笔、橡皮擦等工具，调整颜色和大小。',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=drawing%20toolbar%20with%20brush%20eraser%20color%20size%20controls&image_size=landscape_4_3'
    },
    {
      title: '开始绘画',
      content: '使用食指指向画布进行绘画，握拳暂停，OK手势确认操作。',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=hand%20drawing%20on%20digital%20canvas%20with%20finger%20pointing%20gesture&image_size=landscape_4_3'
    },
    {
      title: '保存作品',
      content: '完成绘画后，可以下载保存您的作品到本地。',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=save%20download%20artwork%20interface%20with%20finished%20drawing&image_size=landscape_4_3'
    }
  ]

  // 手势指南
  const gestureGuide = [
    {
      name: '绘画手势',
      gesture: '食指指向',
      description: '伸出食指，其他手指收起，指向画布进行绘画',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=index%20finger%20pointing%20gesture%20for%20drawing%2C%20hand%20illustration&image_size=square'
    },
    {
      name: '暂停手势',
      gesture: '握拳',
      description: '五指握拳，暂停当前绘画动作',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=closed%20fist%20gesture%20for%20pause%2C%20hand%20illustration&image_size=square'
    },
    {
      name: '确认手势',
      gesture: 'OK手势',
      description: '拇指和食指形成圆圈，其他手指伸直，用于确认操作',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=OK%20hand%20gesture%20with%20thumb%20and%20index%20finger%20circle&image_size=square'
    },
    {
      name: '橡皮擦手势',
      gesture: '张开手掌',
      description: '五指张开，手掌面向摄像头，用于擦除绘画内容',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=open%20palm%20hand%20gesture%20for%20eraser%2C%20hand%20illustration&image_size=square'
    }
  ]

  // 常见问题
  const faqItems = [
    {
      question: '摄像头无法启动怎么办？',
      answer: '请检查浏览器是否允许访问摄像头权限，或尝试刷新页面重新授权。确保没有其他应用正在使用摄像头。'
    },
    {
      question: '手势识别不准确怎么办？',
      answer: '确保光线充足，手部在摄像头视野内，与摄像头保持适当距离（约50-100cm）。可以在设置中调整识别灵敏度。'
    },
    {
      question: '绘画时出现延迟怎么办？',
      answer: '可能是设备性能或网络问题。尝试关闭其他应用程序，或在设置中降低摄像头分辨率和帧率。'
    },
    {
      question: '如何调整画笔大小和颜色？',
      answer: '在工具栏中可以选择不同的画笔大小和颜色。也可以在设置页面中配置默认的绘画参数。'
    },
    {
      question: '作品可以保存到哪里？',
      answer: '作品会自动保存到浏览器本地存储，也可以手动下载为PNG图片文件保存到设备中。'
    },
    {
      question: '支持哪些浏览器？',
      answer: '推荐使用Chrome、Firefox、Safari等现代浏览器。需要支持WebRTC和Canvas API。'
    },
    {
      question: '可以同时识别多只手吗？',
      answer: '是的，应用支持同时识别多只手，可以在设置中调整最大手部数量（1-4只）。'
    },
    {
      question: '如何重置所有设置？',
      answer: '在设置页面的"通用设置"中，点击"重置设置"按钮可以恢复所有默认配置。'
    }
  ]

  /**
   * 下一步教程
   */
  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  /**
   * 上一步教程
   */
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  /**
   * 重置教程
   */
  const resetTutorial = () => {
    setCurrentStep(0)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900">帮助中心</h1>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* 左侧标签页导航 */}
        <nav className="w-64 bg-white border-r border-gray-200 p-4">
          <div className="space-y-1">
            {[
              { id: 'tutorial', label: '使用教程', icon: '📖' },
              { id: 'gestures', label: '手势指南', icon: '👋' },
              { id: 'faq', label: '常见问题', icon: '❓' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-md ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* 右侧内容 */}
        <main className="flex-1 p-6">
          {/* 使用教程 */}
          {activeTab === 'tutorial' && (
            <div className="max-w-4xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium text-gray-900">使用教程</h2>
                <button
                  onClick={resetTutorial}
                  className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>重新开始</span>
                </button>
              </div>

              {/* 进度条 */}
              <div className="mb-8">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>步骤 {currentStep + 1} / {tutorialSteps.length}</span>
                  <span>{Math.round(((currentStep + 1) / tutorialSteps.length) * 100)}% 完成</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* 教程内容 */}
              <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                <div className="aspect-video bg-gray-100">
                  <img
                    src={tutorialSteps[currentStep].image}
                    alt={tutorialSteps[currentStep].title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {tutorialSteps[currentStep].title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {tutorialSteps[currentStep].content}
                  </p>
                </div>
              </div>

              {/* 导航按钮 */}
              <div className="flex items-center justify-between mt-6">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>上一步</span>
                </button>
                
                <div className="flex space-x-2">
                  {tutorialSteps.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className={`w-3 h-3 rounded-full ${
                        index === currentStep ? 'bg-blue-600' : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
                
                <button
                  onClick={nextStep}
                  disabled={currentStep === tutorialSteps.length - 1}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>下一步</span>
                </button>
              </div>
            </div>
          )}

          {/* 手势指南 */}
          {activeTab === 'gestures' && (
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-6">手势指南</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {gestureGuide.map((gesture, index) => (
                  <div key={index} className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                    <div className="aspect-square bg-gray-100">
                      <img
                        src={gesture.image}
                        alt={gesture.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1">{gesture.name}</h3>
                      <p className="text-sm text-blue-600 font-medium mb-2">{gesture.gesture}</p>
                      <p className="text-sm text-gray-600">{gesture.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 使用提示 */}
              <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">使用提示</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 确保手部在摄像头视野内，与摄像头保持50-100cm距离</li>
                  <li>• 保持光线充足，避免背光或阴影遮挡手部</li>
                  <li>• 手势动作要清晰明确，避免过快或模糊的动作</li>
                  <li>• 如果识别不准确，可以在设置中调整识别参数</li>
                </ul>
              </div>
            </div>
          )}

          {/* 常见问题 */}
          {activeTab === 'faq' && (
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-6">常见问题</h2>
              
              <div className="space-y-4">
                {faqItems.map((item, index) => (
                  <div key={index} className="bg-white rounded-lg shadow border border-gray-200">
                    <details className="group">
                      <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50">
                        <h3 className="font-medium text-gray-900">{item.question}</h3>
                        <svg
                          className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </summary>
                      <div className="px-4 pb-4">
                        <p className="text-gray-600 leading-relaxed">{item.answer}</p>
                      </div>
                    </details>
                  </div>
                ))}
              </div>

              {/* 联系支持 */}
              <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                <h3 className="font-medium text-gray-900 mb-2">还有其他问题？</h3>
                <p className="text-gray-600 mb-4">如果以上内容无法解决您的问题，请联系我们的技术支持。</p>
                <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  联系支持
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}