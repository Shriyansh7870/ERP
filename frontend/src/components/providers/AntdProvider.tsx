"use client";

import "@ant-design/v5-patch-for-react-19";
import { ReactNode } from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, App as AntdApp } from "antd";

const theme = {
  token: {
    colorPrimary: "#6366f1",
    colorLink: "#6366f1",
    colorInfo: "#6366f1",
    borderRadius: 8,
    fontFamily: "var(--font-geist-sans)",
  },
  components: {
    Modal: { borderRadiusLG: 16 },
    Form: { itemMarginBottom: 16 },
    Table: { borderRadius: 12 },
    Button: { borderRadius: 8 },
    Input: { borderRadius: 8 },
    Select: { borderRadius: 8 },
  },
};

export default function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider theme={theme}>
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </AntdRegistry>
  );
}
