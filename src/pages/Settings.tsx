import React, { useState } from 'react'
import { ArrowLeft, Save, RotateCcw, Download, Upload, Trash2 } from 'lucide-react'
import { useAppSettings, useDrawingHistory, downloadUtils } from '../hooks/useLocalStorage'
import { useNavigate } from 'react-router-dom'

/**
 * 设置页面组件
 * 提供应用配置、历史记录管理等功能
 */
export function Settings() {
  const navigate = useNavigate()
  const { settings, updateSetting, resetSettings } = useAppSettings()
  const { history, clearHistory, deleteDrawing } = useDrawingHistory()
  const [activeTab, setActiveTab] = useState<'general' | 'camera' | 'gesture' | 'drawing' | 'history'>('general')
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false)

  /**
   * 处理设置保存
   */
  const handleSave = () => {
    // 设置会自动保存到localStorage，这里只是给用户反馈
    alert('设置已保存')
  }

  /**
   * 处理设置重置
   */
  const handleReset = () => {
    resetSettings()
    setShowResetConfirm(false)
    alert('设置已重置为默认值')
  }

  /**
   * 导出设置
   */
  const handleExportSettings = () => {
    const exportData = {
      settings,
      exportTime: new Date().toISOString(),
      version: '1.0.0'
    }
    downloadUtils.downloadJSON(exportData, 'fingerDraw_settings.json')
  }

  /**
   * 导入设置
   */
  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importData = JSON.parse(e.target?.result as string)
        if (importData.settings) {
          Object.entries(importData.settings).forEach(([key, value]) => {
            updateSetting(key as keyof typeof settings, value as any)
          })
          alert('设置导入成功')
        } else {
          alert('无效的设置文件')
        }
      } catch (error) {
        alert('设置文件格式错误')
      }
    }
    reader.readAsText(file)
    
    // 清空input值，允许重复选择同一文件
    event.target.value = ''
  }

  /**
   * 清空历史记录
   */
  const handleClearHistory = () => {
    clearHistory()
    setShowClearHistoryConfirm(false)
    alert('历史记录已清空')
  }

  /**
   * 下载历史记录中的图片
   */
  const handleDownloadHistoryImage = (item: any) => {
    downloadUtils.downloadImage(item.dataUrl, `${item.name}.png`)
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
            <h1 className="text-xl font-semibold text-gray-900">设置</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Save className="w-4 h-4" />
              <span>保存</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* 左侧标签页导航 */}
        <nav className="w-64 bg-white border-r border-gray-200 p-4">
          <div className="space-y-1">
            {[
              { id: 'general', label: '通用设置', icon: '⚙️' },
              { id: 'camera', label: '摄像头设置', icon: '📷' },
              { id: 'gesture', label: '手势识别', icon: '👋' },
              { id: 'drawing', label: '绘图设置', icon: '🎨' },
              { id: 'history', label: '历史记录', icon: '📚' }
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

        {/* 右侧设置内容 */}
        <main className="flex-1 p-6">
          {/* 通用设置 */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">通用设置</h2>
                
                <div className="space-y-4">
                  {/* 主题设置 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      主题
                    </label>
                    <select
                      value={settings.theme}
                      onChange={(e) => updateSetting('theme', e.target.value as 'light' | 'dark')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="light">浅色</option>
                      <option value="dark">深色</option>
                    </select>
                  </div>

                  {/* 语言设置 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      语言
                    </label>
                    <select
                      value={settings.language}
                      onChange={(e) => updateSetting('language', e.target.value as 'zh' | 'en')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="zh">中文</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  {/* 自动保存 */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">自动保存</label>
                      <p className="text-sm text-gray-500">自动保存绘图到本地存储</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoSave}
                      onChange={(e) => updateSetting('autoSave', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </div>

                  {/* 显示教程 */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">显示教程</label>
                      <p className="text-sm text-gray-500">首次使用时显示操作教程</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showTutorial}
                      onChange={(e) => updateSetting('showTutorial', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* 设置管理 */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-4">设置管理</h3>
                
                <div className="flex space-x-4">
                  <button
                    onClick={handleExportSettings}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    <Download className="w-4 h-4" />
                    <span>导出设置</span>
                  </button>
                  
                  <label className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>导入设置</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportSettings}
                      className="hidden"
                    />
                  </label>
                  
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>重置设置</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 摄像头设置 */}
          {activeTab === 'camera' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">摄像头设置</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    分辨率宽度: {settings.cameraConfig.width}px
                  </label>
                  <input
                    type="range"
                    min="320"
                    max="1920"
                    step="160"
                    value={settings.cameraConfig.width}
                    onChange={(e) => updateSetting('cameraConfig', {
                      ...settings.cameraConfig,
                      width: parseInt(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    分辨率高度: {settings.cameraConfig.height}px
                  </label>
                  <input
                    type="range"
                    min="240"
                    max="1080"
                    step="120"
                    value={settings.cameraConfig.height}
                    onChange={(e) => updateSetting('cameraConfig', {
                      ...settings.cameraConfig,
                      height: parseInt(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    帧率: {settings.cameraConfig.frameRate}fps
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="60"
                    step="15"
                    value={settings.cameraConfig.frameRate}
                    onChange={(e) => updateSetting('cameraConfig', {
                      ...settings.cameraConfig,
                      frameRate: parseInt(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    摄像头方向
                  </label>
                  <select
                    value={settings.cameraConfig.facingMode}
                    onChange={(e) => updateSetting('cameraConfig', {
                      ...settings.cameraConfig,
                      facingMode: e.target.value as 'user' | 'environment'
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="user">前置摄像头</option>
                    <option value="environment">后置摄像头</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 手势识别设置 */}
          {activeTab === 'gesture' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">手势识别设置</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    检测置信度: {settings.gestureConfig.minDetectionConfidence}
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={settings.gestureConfig.minDetectionConfidence}
                    onChange={(e) => updateSetting('gestureConfig', {
                      ...settings.gestureConfig,
                      minDetectionConfidence: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    跟踪置信度: {settings.gestureConfig.minTrackingConfidence}
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={settings.gestureConfig.minTrackingConfidence}
                    onChange={(e) => updateSetting('gestureConfig', {
                      ...settings.gestureConfig,
                      minTrackingConfidence: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    最大手部数量: {settings.gestureConfig.maxNumHands}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    step="1"
                    value={settings.gestureConfig.maxNumHands}
                    onChange={(e) => updateSetting('gestureConfig', {
                      ...settings.gestureConfig,
                      maxNumHands: parseInt(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 绘图设置 */}
          {activeTab === 'drawing' && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">绘图设置</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    默认画笔大小: {settings.drawingConfig.defaultBrushSize}px
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={settings.drawingConfig.defaultBrushSize}
                    onChange={(e) => updateSetting('drawingConfig', {
                      ...settings.drawingConfig,
                      defaultBrushSize: parseInt(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    默认颜色
                  </label>
                  <input
                    type="color"
                    value={settings.drawingConfig.defaultColor}
                    onChange={(e) => updateSetting('drawingConfig', {
                      ...settings.drawingConfig,
                      defaultColor: e.target.value
                    })}
                    className="w-full h-10 rounded border border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    默认透明度: {Math.round(settings.drawingConfig.defaultOpacity * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={settings.drawingConfig.defaultOpacity}
                    onChange={(e) => updateSetting('drawingConfig', {
                      ...settings.drawingConfig,
                      defaultOpacity: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 历史记录 */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">历史记录</h2>
                <button
                  onClick={() => setShowClearHistoryConfirm(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>清空历史</span>
                </button>
              </div>
              
              {history.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">暂无历史记录</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {history.map((item) => (
                    <div key={item.id} className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                      <div className="aspect-video bg-gray-100">
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.size.width} × {item.size.height}
                        </p>
                        <div className="flex space-x-2 mt-3">
                          <button
                            onClick={() => handleDownloadHistoryImage(item)}
                            className="flex-1 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                          >
                            下载
                          </button>
                          <button
                            onClick={() => deleteDrawing(item.id)}
                            className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* 重置确认对话框 */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">确认重置设置</h3>
            <p className="text-gray-600 mb-6">此操作将重置所有设置为默认值，是否继续？</p>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 清空历史确认对话框 */}
      {showClearHistoryConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">确认清空历史记录</h3>
            <p className="text-gray-600 mb-6">此操作将删除所有历史记录，是否继续？</p>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowClearHistoryConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleClearHistory}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}