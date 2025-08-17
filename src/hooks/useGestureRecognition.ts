import { useRef, useCallback, useEffect } from 'react'
import { Hands, Results } from '@mediapipe/hands'

/**
 * 手势类型枚举
 */
export enum GestureType {
  NONE = 'none',
  DRAW = 'draw',
  ERASE = 'erase',
  PAUSE = 'pause',
  CONFIRM = 'confirm'
}

/**
 * 手势识别结果接口
 */
export interface GestureResult {
  type: GestureType
  position: { x: number; y: number } | null
  confidence: number
}

/**
 * 手势识别配置接口
 */
export interface GestureConfig {
  minDetectionConfidence: number
  minTrackingConfidence: number
  maxNumHands: number
}

/**
 * 手势识别Hook
 * 使用MediaPipe Hands进行实时手势识别
 */
export function useGestureRecognition(
  config: GestureConfig = {
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
    maxNumHands: 1
  }
) {
  const handsRef = useRef<Hands | null>(null)
  const isInitializedRef = useRef(false)
  const animationFrameRef = useRef<number | null>(null)
  const isRunningRef = useRef(false)
  const videoElementRef = useRef<HTMLVideoElement | null>(null)

  /**
   * 分析手部关键点，识别手势类型
   */
  const analyzeGesture = useCallback((landmarks: any[]): GestureResult => {
    if (!landmarks || landmarks.length === 0) {
      return {
        type: GestureType.NONE,
        position: null,
        confidence: 0
      }
    }

    const hand = landmarks[0]
    
    // 获取关键点位置
    const thumb_tip = hand[4]  // 拇指尖
    const thumb_ip = hand[3]   // 拇指指间关节
    const index_tip = hand[8]  // 食指尖
    const index_pip = hand[6]  // 食指近端指间关节
    const middle_tip = hand[12] // 中指尖
    const middle_pip = hand[10] // 中指近端指间关节
    const ring_tip = hand[16]   // 无名指尖
    const ring_pip = hand[14]   // 无名指近端指间关节
    const pinky_tip = hand[20]  // 小指尖
    const pinky_pip = hand[18]  // 小指近端指间关节
    // const wrist = hand[0]       // 手腕

    // 计算手指是否伸直
    const isThumbUp = thumb_tip.y < thumb_ip.y
    const isIndexUp = index_tip.y < index_pip.y
    const isMiddleUp = middle_tip.y < middle_pip.y
    const isRingUp = ring_tip.y < ring_pip.y
    const isPinkyUp = pinky_tip.y < pinky_pip.y

    // 计算拇指和食指距离（用于OK手势）
    const thumbIndexDistance = Math.sqrt(
      Math.pow(thumb_tip.x - index_tip.x, 2) + 
      Math.pow(thumb_tip.y - index_tip.y, 2)
    )

    let gestureType = GestureType.NONE
    let confidence = 0.5

    // 手势识别逻辑
    if (thumbIndexDistance < 0.05 && isMiddleUp && isRingUp && isPinkyUp) {
      // OK手势：拇指和食指形成圆圈，其他手指伸直
      gestureType = GestureType.CONFIRM
      confidence = 0.9
    } else if (isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
      // 食指手势：只有食指伸直
      gestureType = GestureType.DRAW
      confidence = 0.8
    } else if (!isThumbUp && !isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
      // 握拳手势：所有手指收起
      gestureType = GestureType.ERASE
      confidence = 0.7
    } else if (isThumbUp && isIndexUp && isMiddleUp && isRingUp && isPinkyUp) {
      // 张开手掌：所有手指伸直
      gestureType = GestureType.PAUSE
      confidence = 0.8
    }

    // 计算手势位置（使用食指尖位置）
    const position = {
      x: index_tip.x,
      y: index_tip.y
    }

    return {
      type: gestureType,
      position,
      confidence
    }
  }, [])

  /**
   * 处理MediaPipe识别结果
   */
  const onResults = useCallback((results: Results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const gesture = analyzeGesture(results.multiHandLandmarks)
      
      console.log('MediaPipe results processed:', {
        handCount: results.multiHandLandmarks.length,
        gesture: gesture.type,
        confidence: gesture.confidence,
        position: gesture.position
      })
      
      // 只有当手势不是NONE时才触发事件
      if (gesture.type !== GestureType.NONE) {
        // 触发自定义事件，传递手势识别结果
        const event = new CustomEvent('gestureDetected', {
          detail: gesture
        })
        window.dispatchEvent(event)
        console.log('Gesture event dispatched:', gesture)
      }
    } else {
      // 没有检测到手部，触发NONE手势
      const noneGesture = {
        type: GestureType.NONE,
        position: null,
        confidence: 0
      }
      const event = new CustomEvent('gestureDetected', {
        detail: noneGesture
      })
      window.dispatchEvent(event)
    }
  }, [analyzeGesture])

  /**
   * 初始化MediaPipe Hands
   */
  const initializeHands = useCallback(async (videoElement: HTMLVideoElement) => {
    if (isInitializedRef.current || !videoElement) return

    try {
      // 存储video元素引用
      videoElementRef.current = videoElement
      
      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        }
      })

      hands.setOptions({
        maxNumHands: config.maxNumHands,
        modelComplexity: 1,
        minDetectionConfidence: config.minDetectionConfidence,
        minTrackingConfidence: config.minTrackingConfidence
      })

      hands.onResults(onResults)
      handsRef.current = hands
      isInitializedRef.current = true

      console.log('MediaPipe Hands initialized successfully')
    } catch (error) {
      console.error('Failed to initialize MediaPipe Hands:', error)
    }
  }, [config, onResults])

  /**
   * 开始手势识别
   */
  const startRecognition = useCallback(async () => {
    const videoElement = videoElementRef.current
    if (!handsRef.current || !videoElement || isRunningRef.current) {
      console.log('Cannot start recognition:', {
        hasHands: !!handsRef.current,
        hasVideo: !!videoElement,
        isRunning: isRunningRef.current
      })
      return
    }

    isRunningRef.current = true
    console.log('Starting gesture recognition...')

    const processFrame = async () => {
      if (!isRunningRef.current) {
        console.log('Recognition stopped')
        return
      }
      
      const currentVideo = videoElementRef.current
      if (currentVideo && currentVideo.readyState >= 2 && handsRef.current) {
        try {
          await handsRef.current.send({ image: currentVideo })
        } catch (error) {
          console.error('Error processing frame:', error)
        }
      }
      
      if (isRunningRef.current) {
        animationFrameRef.current = requestAnimationFrame(processFrame)
      }
    }

    processFrame()
  }, [])

  /**
   * 停止手势识别
   */
  const stopRecognition = useCallback(() => {
    console.log('Stopping gesture recognition...')
    isRunningRef.current = false
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    
    if (handsRef.current) {
      handsRef.current.close()
      handsRef.current = null
      isInitializedRef.current = false
    }
  }, [])

  /**
   * 更新配置
   */
  const updateConfig = useCallback((newConfig: Partial<GestureConfig>) => {
    if (handsRef.current) {
      handsRef.current.setOptions({
        maxNumHands: newConfig.maxNumHands ?? config.maxNumHands,
        minDetectionConfidence: newConfig.minDetectionConfidence ?? config.minDetectionConfidence,
        minTrackingConfidence: newConfig.minTrackingConfidence ?? config.minTrackingConfidence
      })
    }
  }, [config])

  // 清理资源
  useEffect(() => {
    return () => {
      stopRecognition()
    }
  }, [])

  return {
    initializeHands,
    startRecognition,
    stopRecognition,
    updateConfig,
    isInitialized: isInitializedRef.current
  }
}