// Fix for Ant Design icon TypeScript errors
declare module '@ant-design/icons' {
  import { ComponentType } from 'react'
  
  interface AntdIconProps {
    className?: string
    style?: React.CSSProperties
    spin?: boolean
    rotate?: number
    twoToneColor?: string
    onClick?: (event: React.MouseEvent<HTMLElement, MouseEvent>) => void
    onPointerEnterCapture?: any
    onPointerLeaveCapture?: any
  }

  const HomeOutlined: ComponentType<AntdIconProps>
  const MenuOutlined: ComponentType<AntdIconProps>
  const ShoppingCartOutlined: ComponentType<AntdIconProps>
  const UserOutlined: ComponentType<AntdIconProps>
  const OrderedListOutlined: ComponentType<AntdIconProps>
  const HeartOutlined: ComponentType<AntdIconProps>
  const StarOutlined: ComponentType<AntdIconProps>
  const FireOutlined: ComponentType<AntdIconProps>
  const GiftOutlined: ComponentType<AntdIconProps>
  const PhoneOutlined: ComponentType<AntdIconProps>
  const CustomerServiceOutlined: ComponentType<AntdIconProps>
  const HistoryOutlined: ComponentType<AntdIconProps>
  const CloseOutlined: ComponentType<AntdIconProps>
  const LogoutOutlined: ComponentType<AntdIconProps>
  const SettingOutlined: ComponentType<AntdIconProps>
  const NotificationOutlined: ComponentType<AntdIconProps>
  const SearchOutlined: ComponentType<AntdIconProps>
  const MessageOutlined: ComponentType<AntdIconProps>
  const PlusOutlined: ComponentType<AntdIconProps>
  const MinusOutlined: ComponentType<AntdIconProps>
  
  export {
    HomeOutlined,
    MenuOutlined,
    ShoppingCartOutlined,
    UserOutlined,
    OrderedListOutlined,
    HeartOutlined,
    StarOutlined,
    FireOutlined,
    GiftOutlined,
    PhoneOutlined,
    CustomerServiceOutlined,
    HistoryOutlined,
    CloseOutlined,
    LogoutOutlined,
    SettingOutlined,
    NotificationOutlined,
    SearchOutlined,
    MessageOutlined,
    PlusOutlined,
    MinusOutlined
  }
}

export {}