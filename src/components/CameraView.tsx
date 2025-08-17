import React from 'react'

interface CameraViewProps {
  status: 'idle' | 'requesting' | 'active' | 'error'
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
}

/**
 * 摄像头视图组件
 * 显示实时摄像头画面和手势识别标记
 * 注意：摄像头流管理由useCamera hook统一处理
 */
function CameraView({ status, videoRef, canvasRef }: CameraViewProps) {

  /**
   * 渲染状态内容
   */
  const renderContent = () => {
    switch (status) {
      case 'idle':
        return (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p>摄像头未启动</p>
            </div>
          </div>
        )
      
      case 'requesting':
        return (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center animate-pulse">
                <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p>请求摄像头权限...</p>
            </div>
          </div>
        )
      
      case 'error':
        return (
          <div className="flex items-center justify-center h-full text-red-500">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <p>摄像头访问失败</p>
              <p className="text-sm mt-2">请检查权限设置</p>
            </div>
          </div>
        )
      
      case 'active':
        return (
          <div className="relative h-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover rounded-lg"
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
            />
          </div>
        )
      
      default:
        return null
    }
  }

  return (
    <div className="h-full">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">摄像头视图</h3>
      <div className="bg-gray-100 rounded-lg h-96">
        {renderContent()}
      </div>
    </div>
  )
}

export default CameraView