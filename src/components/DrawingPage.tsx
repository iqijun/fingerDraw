import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import CameraView from './CameraView'
import { DrawingCanvas } from './DrawingCanvas'
import Toolbar from './Toolbar'
import StatusIndicator from './StatusIndicator'
import { useCamera } from '../hooks/useCamera'

/**
 * 主绘图页面组件
 * 包含摄像头视图、绘图画布、工具栏和状态指示器
 */
function DrawingPage() {
  const [gestureStatus, setGestureStatus] = useState<'idle' | 'initializing' | 'active' | 'error'>('idle')
  const [drawingMode, setDrawingMode] = useState<'draw' | 'erase'>('draw')
  
  // 使用摄像头Hook
  const {
    videoRef,
    canvasRef: cameraCanvasRef,
    status: cameraStatus,
    startCamera,
    stopCamera
  } = useCamera()

  /**
   * 初始化摄像头和手势识别
   */
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // 启动摄像头
        await startCamera()
        
        setGestureStatus('initializing')
        // 这里将集成手势识别初始化逻辑
        setGestureStatus('active')
      } catch (error) {
        console.error('初始化失败:', error)
        setGestureStatus('error')
      }
    }

    initializeApp()
    
    // 清理函数
    return () => {
      stopCamera()
    }
  }, [startCamera, stopCamera])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">手势识别绘图</h1>
          <div className="flex space-x-4">
            <Link 
              to="/settings" 
              className="btn-secondary"
            >
              设置
            </Link>
            <Link 
              to="/help" 
              className="btn-secondary"
            >
              帮助
            </Link>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="flex-1 flex">
        {/* 左侧工具栏 */}
        <aside className="w-20 bg-white shadow-sm border-r border-gray-200 p-4">
          <Toolbar 
            drawingMode={drawingMode}
            onModeChange={setDrawingMode}
          />
        </aside>

        {/* 中间绘图区域 */}
        <div className="flex-1 flex flex-col">
          {/* 状态指示器 */}
          <div className="bg-white border-b border-gray-200 px-6 py-3">
            <StatusIndicator 
              cameraStatus={cameraStatus}
              gestureStatus={gestureStatus}
              drawingMode={drawingMode}
            />
          </div>

          {/* 绘图画布 */}
          <div className="flex-1 p-6">
            <DrawingCanvas />
          </div>
        </div>

        {/* 右侧摄像头视图 */}
        <aside className="w-80 bg-white shadow-sm border-l border-gray-200 p-4">
          <CameraView 
            status={cameraStatus} 
            videoRef={videoRef}
            canvasRef={cameraCanvasRef}
          />
        </aside>
      </main>
    </div>
  )
}

export default DrawingPage