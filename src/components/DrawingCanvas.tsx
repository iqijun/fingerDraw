import { useRef, useEffect } from 'react'
import { fabric } from 'fabric'
import { DrawingMode } from '../stores/useDrawingStore'

/**
 * 绘图画布组件props接口
 */
interface DrawingCanvasProps {
  gesturePosition?: {x: number, y: number} | null
  isDrawing?: boolean
  drawingMode?: DrawingMode
  brushColor?: string
  brushSize?: number
  brushOpacity?: number
  videoRef?: React.RefObject<HTMLVideoElement>
}

/**
 * 绘图画布组件
 * 基于Fabric.js实现的绘图功能，支持手势控制
 */
export function DrawingCanvas({
  gesturePosition,
  isDrawing = false,
  drawingMode = DrawingMode.BRUSH,
  brushColor = '#2563eb',
  brushSize = 5,
  brushOpacity = 1,
  videoRef
}: DrawingCanvasProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null)
  const isDrawingPathRef = useRef(false)
  const currentPathRef = useRef<fabric.Path | null>(null)
  const pathPointsRef = useRef<string>('')

  /**
   * 将摄像头坐标转换为画布坐标
   * 优化后的坐标转换，使绘图集中在屏幕中间区域
   */
  const convertVideoToCanvasCoords = (videoX: number, videoY: number) => {
    if (!videoRef?.current || !canvasRef.current) {
      console.log('convertVideoToCanvasCoords: missing refs', {
        videoRef: !!videoRef?.current,
        canvasRef: !!canvasRef.current
      })
      return { x: 0, y: 0 }
    }
    
    const canvas = canvasRef.current
    
    // MediaPipe返回的坐标是归一化的(0-1)，需要转换为画布坐标
    // 注意：摄像头是镜像的，所以x坐标需要翻转
    // 添加缩放和偏移，使绘图集中在屏幕中间80%的区域
    const drawingAreaScale = 0.8 // 绘图区域占画布的80%
    const offsetX = canvas.width * (1 - drawingAreaScale) / 2 // 水平居中偏移
    const offsetY = canvas.height * (1 - drawingAreaScale) / 2 // 垂直居中偏移
    
    const canvasX = offsetX + (1 - videoX) * canvas.width * drawingAreaScale
    const canvasY = offsetY + videoY * canvas.height * drawingAreaScale
    
    console.log('Coordinate conversion:', {
      input: { videoX, videoY },
      canvasSize: { width: canvas.width, height: canvas.height },
      drawingArea: { scale: drawingAreaScale, offsetX, offsetY },
      output: { x: canvasX, y: canvasY }
    })
    
    return { x: canvasX, y: canvasY }
  }

  /**
   * 初始化Fabric.js画布 - 全屏适配
   */
  useEffect(() => {
    const initializeCanvas = () => {
      if (!canvasRef.current) return
      
      // 获取窗口尺寸，设置为全屏画布
      const canvasWidth = window.innerWidth
      const canvasHeight = window.innerHeight
      
      console.log('Initializing full-screen canvas:', { canvasWidth, canvasHeight })
      
      // 设置canvas元素尺寸
      canvasRef.current.width = canvasWidth
      canvasRef.current.height = canvasHeight
      
      if (!fabricCanvasRef.current) {
        // 初始化Fabric画布
        fabricCanvasRef.current = new fabric.Canvas(canvasRef.current, {
          width: canvasWidth,
          height: canvasHeight,
          backgroundColor: '#ffffff',
          isDrawingMode: false, // 禁用默认绘图模式，使用手势控制
        })

        // 设置默认画笔属性
        const canvas = fabricCanvasRef.current
        canvas.freeDrawingBrush.width = brushSize
        canvas.freeDrawingBrush.color = brushColor
      } else {
        // 更新现有画布尺寸
        fabricCanvasRef.current.setDimensions({
          width: canvasWidth,
          height: canvasHeight
        })
        fabricCanvasRef.current.renderAll()
      }
    }
    
    // 窗口大小变化处理函数
    const handleResize = () => {
      console.log('Window resized, updating canvas size')
      initializeCanvas()
    }
    
    // 初始化画布
    initializeCanvas()
    
    // 监听窗口大小变化
    window.addEventListener('resize', handleResize)

    // 清理函数
    return () => {
      window.removeEventListener('resize', handleResize)
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose()
        fabricCanvasRef.current = null
      }
    }
  }, [])

  /**
   * 更新画笔属性
   */
  useEffect(() => {
    if (fabricCanvasRef.current) {
      const canvas = fabricCanvasRef.current
      canvas.freeDrawingBrush.width = brushSize
      canvas.freeDrawingBrush.color = brushColor
      
      // 设置画笔透明度
      const brush = canvas.freeDrawingBrush as any
      if (brush.color) {
        const color = new fabric.Color(brushColor)
        color.setAlpha(brushOpacity)
        brush.color = color.toRgba()
      }
    }
  }, [brushSize, brushColor, brushOpacity])

  /**
   * 处理手势绘图
   */
  useEffect(() => {
    if (!fabricCanvasRef.current || !gesturePosition) {
      if (!fabricCanvasRef.current) {
        console.log('DrawingCanvas: fabricCanvasRef not ready')
      }
      if (!gesturePosition) {
        console.log('DrawingCanvas: no gesturePosition')
      }
      return
    }

    const canvas = fabricCanvasRef.current
    const { x, y } = convertVideoToCanvasCoords(gesturePosition.x, gesturePosition.y)

    console.log('DrawingCanvas processing gesture:', {
      gesturePosition,
      convertedCoords: { x, y },
      isDrawing,
      drawingMode
    })

    if (isDrawing) {
      if (drawingMode === DrawingMode.BRUSH) {
        // 开始绘图或继续绘图
        if (!isDrawingPathRef.current) {
          // 开始新的绘图路径
          console.log('Starting new drawing path at:', { x, y })
          isDrawingPathRef.current = true
          pathPointsRef.current = `M ${x} ${y}`
        } else {
          // 继续当前路径
          pathPointsRef.current += ` L ${x} ${y}`
          
          // 创建并更新路径
          if (currentPathRef.current) {
            canvas.remove(currentPathRef.current)
          }
          
          const path = new fabric.Path(pathPointsRef.current, {
            stroke: brushColor,
            strokeWidth: brushSize,
            fill: '',
            strokeLineCap: 'round',
            strokeLineJoin: 'round',
            opacity: brushOpacity
          })
          
          canvas.add(path)
          currentPathRef.current = path
          canvas.renderAll()
          console.log('Updated drawing path, total points:', pathPointsRef.current.split(' ').length)
        }
      } else if (drawingMode === DrawingMode.ERASER) {
         // 擦除模式
         console.log('Erasing at:', { x, y })
         const objects = canvas.getObjects()
         const eraserSize = brushSize * 2 // 擦除区域稍大一些
         let erasedCount = 0
         objects.forEach(obj => {
           // 检查对象是否与擦除点相交
           const objBounds = obj.getBoundingRect()
           if (x >= objBounds.left - eraserSize && x <= objBounds.left + objBounds.width + eraserSize &&
               y >= objBounds.top - eraserSize && y <= objBounds.top + objBounds.height + eraserSize) {
             canvas.remove(obj)
             erasedCount++
           }
         })
         if (erasedCount > 0) {
           console.log('Erased', erasedCount, 'objects')
           canvas.renderAll()
         }
       }
    } else {
      // 停止绘图
      if (isDrawingPathRef.current) {
        console.log('Stopping drawing, finalizing path')
        isDrawingPathRef.current = false
        currentPathRef.current = null
        pathPointsRef.current = ''
      }
    }
  }, [gesturePosition, isDrawing, drawingMode, brushColor, brushSize, brushOpacity])

  /**
   * 清除画布
   */
  const clearCanvas = () => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.clear()
      fabricCanvasRef.current.backgroundColor = '#ffffff'
      fabricCanvasRef.current.renderAll()
    }
  }

  /**
   * 保存画布为图片
   */
  const saveCanvas = () => {
    if (fabricCanvasRef.current) {
      const dataURL = fabricCanvasRef.current.toDataURL({
        format: 'png',
        quality: 1.0
      })
      
      // 创建下载链接
      const link = document.createElement('a')
      link.download = `finger-draw-${Date.now()}.png`
      link.href = dataURL
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  /**
   * 撤销操作
   */
  const undo = () => {
    if (fabricCanvasRef.current) {
      const objects = fabricCanvasRef.current.getObjects()
      if (objects.length > 0) {
        fabricCanvasRef.current.remove(objects[objects.length - 1])
        fabricCanvasRef.current.renderAll()
      }
    }
  }

  return (
    <div className="fixed inset-0 z-0">
      {/* 全屏画布 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full bg-white cursor-crosshair"
        style={{ touchAction: 'none' }}
      />
      
      {/* 浮动工具栏 */}
      <div className="absolute top-4 right-4 flex space-x-2 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg">
        <button
          onClick={undo}
          className="btn-secondary text-sm"
          title="撤销"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          撤销
        </button>
        <button
          onClick={clearCanvas}
          className="btn-secondary text-sm"
          title="清除画布"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          清除
        </button>
        <button
          onClick={saveCanvas}
          className="btn-primary text-sm"
          title="保存图片"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          保存
        </button>
      </div>
    </div>
  )
}