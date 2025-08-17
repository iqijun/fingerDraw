interface StatusIndicatorProps {
  cameraStatus: 'idle' | 'requesting' | 'active' | 'error'
  gestureStatus: 'idle' | 'initializing' | 'active' | 'error'
  drawingMode: 'draw' | 'erase'
}

/**
 * 状态指示器组件
 * 显示摄像头、手势识别和绘图模式的状态
 */
function StatusIndicator({ cameraStatus, gestureStatus, drawingMode }: StatusIndicatorProps) {
  /**
   * 获取状态显示信息
   */
  const getStatusInfo = (status: string, type: 'camera' | 'gesture') => {
    const configs = {
      camera: {
        idle: { text: '未启动', color: 'text-gray-500', bg: 'bg-gray-100' },
        requesting: { text: '请求权限', color: 'text-yellow-600', bg: 'bg-yellow-100' },
        active: { text: '正常运行', color: 'text-green-600', bg: 'bg-green-100' },
        error: { text: '访问失败', color: 'text-red-600', bg: 'bg-red-100' }
      },
      gesture: {
        idle: { text: '未初始化', color: 'text-gray-500', bg: 'bg-gray-100' },
        initializing: { text: '初始化中', color: 'text-yellow-600', bg: 'bg-yellow-100' },
        active: { text: '识别中', color: 'text-green-600', bg: 'bg-green-100' },
        error: { text: '识别失败', color: 'text-red-600', bg: 'bg-red-100' }
      }
    }
    
    return configs[type][status as keyof typeof configs[typeof type]] || configs[type].idle
  }

  const cameraInfo = getStatusInfo(cameraStatus, 'camera')
  const gestureInfo = getStatusInfo(gestureStatus, 'gesture')

  return (
    <div className="flex items-center space-x-6">
      {/* 摄像头状态 */}
      <div className="flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${cameraInfo.bg}`}>
          <div className={`w-full h-full rounded-full ${cameraInfo.color.replace('text-', 'bg-')}`}></div>
        </div>
        <span className="text-sm font-medium text-gray-700">摄像头:</span>
        <span className={`text-sm ${cameraInfo.color}`}>{cameraInfo.text}</span>
      </div>

      {/* 手势识别状态 */}
      <div className="flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${gestureInfo.bg}`}>
          <div className={`w-full h-full rounded-full ${gestureInfo.color.replace('text-', 'bg-')}`}></div>
        </div>
        <span className="text-sm font-medium text-gray-700">手势识别:</span>
        <span className={`text-sm ${gestureInfo.color}`}>{gestureInfo.text}</span>
      </div>

      {/* 绘图模式 */}
      <div className="flex items-center space-x-2">
        <div className="w-3 h-3 rounded-full bg-blue-100">
          <div className="w-full h-full rounded-full bg-blue-600"></div>
        </div>
        <span className="text-sm font-medium text-gray-700">模式:</span>
        <span className="text-sm text-blue-600">
          {drawingMode === 'draw' ? '绘图' : '橡皮擦'}
        </span>
      </div>

      {/* 分隔线 */}
      <div className="border-l border-gray-300 h-6"></div>

      {/* 使用提示 */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>
          {cameraStatus === 'active' && gestureStatus === 'active'
            ? '伸出食指开始绘图，握拳切换橡皮擦'
            : '等待系统初始化完成...'}
        </span>
      </div>
    </div>
  )
}

export default StatusIndicator