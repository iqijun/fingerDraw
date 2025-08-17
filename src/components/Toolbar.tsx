import { useState } from 'react'

interface ToolbarProps {
  drawingMode: 'draw' | 'erase'
  onModeChange: (mode: 'draw' | 'erase') => void
}

/**
 * 工具栏组件
 * 包含颜色选择、画笔大小、绘图模式等工具
 */
function Toolbar({ drawingMode, onModeChange }: ToolbarProps) {
  const [selectedColor, setSelectedColor] = useState('#2563eb')
  const [brushSize, setBrushSize] = useState(5)
  const [showColorPicker, setShowColorPicker] = useState(false)

  // 预设颜色
  const presetColors = [
    '#2563eb', // 蓝色
    '#dc2626', // 红色
    '#16a34a', // 绿色
    '#ca8a04', // 黄色
    '#9333ea', // 紫色
    '#ea580c', // 橙色
    '#0891b2', // 青色
    '#be185d', // 粉色
    '#374151', // 灰色
    '#000000', // 黑色
  ]

  /**
   * 处理颜色选择
   */
  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
    setShowColorPicker(false)
    // 这里将来会更新Fabric.js画布的画笔颜色
  }

  /**
   * 处理画笔大小变化
   */
  const handleBrushSizeChange = (size: number) => {
    setBrushSize(size)
    // 这里将来会更新Fabric.js画布的画笔大小
  }

  return (
    <div className="flex flex-col space-y-4">
      {/* 绘图模式切换 */}
      <div className="space-y-2">
        <button
          onClick={() => onModeChange('draw')}
          className={`tool-button ${
            drawingMode === 'draw'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          title="绘图模式"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        
        <button
          onClick={() => onModeChange('erase')}
          className={`tool-button ${
            drawingMode === 'erase'
              ? 'bg-red-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          title="橡皮擦模式"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* 分隔线 */}
      <div className="border-t border-gray-300"></div>

      {/* 颜色选择器 */}
      <div className="relative">
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="tool-button border-2 border-gray-300"
          style={{ backgroundColor: selectedColor }}
          title="选择颜色"
        >
          <div className="w-6 h-6 rounded-full border border-white"></div>
        </button>
        
        {showColorPicker && (
          <div className="absolute left-16 top-0 bg-white rounded-lg shadow-lg border border-gray-200 p-3 z-10">
            <div className="grid grid-cols-2 gap-2">
              {presetColors.map((color) => (
                <button
                  key={color}
                  onClick={() => handleColorSelect(color)}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 hover:scale-110 transition-transform"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <input
                type="color"
                value={selectedColor}
                onChange={(e) => handleColorSelect(e.target.value)}
                className="w-full h-8 rounded border border-gray-300"
                title="自定义颜色"
              />
            </div>
          </div>
        )}
      </div>

      {/* 画笔大小 */}
      <div className="space-y-2">
        {[2, 5, 10, 15].map((size) => (
          <button
            key={size}
            onClick={() => handleBrushSizeChange(size)}
            className={`tool-button ${
              brushSize === size
                ? 'bg-primary-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            title={`画笔大小: ${size}px`}
          >
            <div
              className="rounded-full bg-current"
              style={{
                width: `${Math.min(size, 20)}px`,
                height: `${Math.min(size, 20)}px`
              }}
            ></div>
          </button>
        ))}
      </div>

      {/* 分隔线 */}
      <div className="border-t border-gray-300"></div>

      {/* 手势状态指示 */}
      <div className="text-center">
        <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-2">
          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
          </svg>
        </div>
        <p className="text-xs text-gray-600">手势识别</p>
        <p className="text-xs text-green-600">正常</p>
      </div>
    </div>
  )
}

export default Toolbar