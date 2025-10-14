"use client";

import { Tabs, Card } from "antd";
import RestaurantProfileTab from "@/components/settings/RestaurantProfileTab";
import ChangePasswordTab from "@/components/settings/ChangePasswordTab";
import MultiTwoFactorSetup from "@/components/auth/MultiTwoFactorSetup";

export default function SettingsPage() {
  return (
    <Card title="تنظیمات" style={{ margin: 24 }}>
      <Tabs
        defaultActiveKey="restaurant-profile"
        items={[
          {
            key: "restaurant-profile",
            label: "پروفایل کاربری",
            children: <RestaurantProfileTab />,
          },
          {
            key: "change-password",
            label: "تغییر پسورد",
            children: <ChangePasswordTab />,
          },
          {
            key: "2fa",
            label: "2FA Code",
            children: <MultiTwoFactorSetup onClose={() => {}} />,
          },
        ]}
      />
    </Card>
  );
}
