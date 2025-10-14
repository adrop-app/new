// global.d.ts
declare module '@ant-design/icons' {
  import * as React from 'react'
  
  interface BaseIconProps {
    style?: React.CSSProperties
    className?: string
    onClick?: () => void
    twoToneColor?: string
  }
  
  export const SearchOutlined: React.FC<BaseIconProps>
  export const MessageOutlined: React.FC<BaseIconProps>
  export const ShoppingCartOutlined: React.FC<BaseIconProps>
  export const HomeOutlined: React.FC<BaseIconProps>
  export const OrderedListOutlined: React.FC<BaseIconProps>
  export const UserOutlined: React.FC<BaseIconProps>
  export const CustomerServiceOutlined: React.FC<BaseIconProps>
  export const GiftOutlined: React.FC<BaseIconProps>
  export const StarOutlined: React.FC<BaseIconProps>
  export const HeartOutlined: React.FC<BaseIconProps>
  export const FireOutlined: React.FC<BaseIconProps>
  export const PhoneOutlined: React.FC<BaseIconProps>
  export const MenuOutlined: React.FC<BaseIconProps>
  export const CloseOutlined: React.FC<BaseIconProps>
  export const LogoutOutlined: React.FC<BaseIconProps>
  export const SettingOutlined: React.FC<BaseIconProps>
  export const HistoryOutlined: React.FC<BaseIconProps>
}