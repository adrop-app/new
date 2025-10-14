// TypeScript fix for Ant Design icons
declare global {
  namespace JSX {
    interface IntrinsicAttributes {
      onPointerEnterCapture?: any
      onPointerLeaveCapture?: any
    }
  }
}

export {}