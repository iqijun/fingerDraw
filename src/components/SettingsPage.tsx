import { useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * 设置页面组件
 * 配置摄像头、手势识别和绘图参数
 */
function SettingsPage() {
  // 摄像头设置
  const [cameraSettings, setCameraSettings] = useState({
    deviceId: '',
    resolution: '640x480',
    frameRate: 30
  })

  // 手势设置
  const [gestureSettings, setGestureSettings] = useState({
    sensitivity: 0.7,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
    autoCalibration: true
  })

  // 绘图设置
  const [drawingSettings, setDrawingSettings] = useState({
    canvasWidth: 800,
    canvasHeight: 600,
    backgroundColor: '#ffffff',
    defaultBrushSize: 5,
    defaultBrushColor: '#2563eb'
  })

  /**
   * 保存设置到本地存储
   */
  const saveSettings = () => {
    const settings = {
      camera: cameraSettings,
      gesture: gestureSettings,
      drawing: drawingSettings
    }
    
    localStorage.setItem('fingerDrawSettings', JSON.stringify(settings))
    alert('设置已保存')
  }

  /**
   * 重置为默认设置
   */
  const resetSettings = () => {
    setCameraSettings({
      deviceId: '',
      resolution: '640x480',
      frameRate: 30
    })
    
    setGestureSettings({
      sensitivity: 0.7,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
      autoCalibration: true
    })
    
    setDrawingSettings({
      canvasWidth: 800,
      canvasHeight: 600,
      backgroundColor: '#ffffff',
      defaultBrushSize: 5,
      defaultBrushColor: '#2563eb'
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-gray-900"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">设置</h1>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={resetSettings}
              className="btn-secondary"
            >
              重置默认
            </button>
            <button
              onClick={saveSettings}
              className="btn-primary"
            >
              保存设置
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* 摄像头设置 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">摄像头设置</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  摄像头设备
                </label>
                <select
                  value={cameraSettings.deviceId}
                  onChange={(e) => setCameraSettings(prev => ({ ...prev, deviceId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">默认摄像头</option>
                  <option value="device1">前置摄像头</option>
                  <option value="device2">后置摄像头</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  分辨率
                </label>
                <select
                  value={cameraSettings.resolution}
                  onChange={(e) => setCameraSettings(prev => ({ ...prev, resolution: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="640x480">640 × 480</option>
                  <option value="1280x720">1280 × 720</option>
                  <option value="1920x1080">1920 × 1080</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  帧率: {cameraSettings.frameRate} FPS
                </label>
                <input
                  type="range"
                  min="15"
                  max="60"
                  step="15"
                  value={cameraSettings.frameRate}
                  onChange={(e) => setCameraSettings(prev => ({ ...prev, frameRate: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* 手势识别设置 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">手势识别设置</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  识别灵敏度: {(gestureSettings.sensitivity * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.1"
                  value={gestureSettings.sensitivity}
                  onChange={(e) => setGestureSettings(prev => ({ ...prev, sensitivity: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  最小检测置信度: {(gestureSettings.minDetectionConfidence * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.1"
                  value={gestureSettings.minDetectionConfidence}
                  onChange={(e) => setGestureSettings(prev => ({ ...prev, minDetectionConfidence: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  最小跟踪置信度: {(gestureSettings.minTrackingConfidence * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.1"
                  value={gestureSettings.minTrackingConfidence}
                  onChange={(e) => setGestureSettings(prev => ({ ...prev, minTrackingConfidence: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="autoCalibration"
                  checked={gestureSettings.autoCalibration}
                  onChange={(e) => setGestureSettings(prev => ({ ...prev, autoCalibration: e.target.checked }))}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="autoCalibration" className="ml-2 block text-sm text-gray-700">
                  启用自动校准
                </label>
              </div>
            </div>
          </div>

          {/* 绘图设置 */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">绘图设置</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    画布宽度
                  </label>
                  <input
                    type="number"
                    min="400"
                    max="1920"
                    value={drawingSettings.canvasWidth}
                    onChange={(e) => setDrawingSettings(prev => ({ ...prev, canvasWidth: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    画布高度
                  </label>
                  <input
                    type="number"
                    min="300"
                    max="1080"
                    value={drawingSettings.canvasHeight}
                    onChange={(e) => setDrawingSettings(prev => ({ ...prev, canvasHeight: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  背景颜色
                </label>
                <input
                  type="color"
                  value={drawingSettings.backgroundColor}
                  onChange={(e) => setDrawingSettings(prev => ({ ...prev, backgroundColor: e.target.value }))}
                  className="w-20 h-10 border border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  默认画笔大小: {drawingSettings.defaultBrushSize}px
                </label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={drawingSettings.defaultBrushSize}
                  onChange={(e) => setDrawingSettings(prev => ({ ...prev, defaultBrushSize: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  默认画笔颜色
                </label>
                <input
                  type="color"
                  value={drawingSettings.defaultBrushColor}
                  onChange={(e) => setDrawingSettings(prev => ({ ...prev, defaultBrushColor: e.target.value }))}
                  className="w-20 h-10 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default SettingsPage