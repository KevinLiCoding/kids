import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '少儿编程题解网',
  description: '少儿编程学习题解分享平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}