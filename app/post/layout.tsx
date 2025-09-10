export default function PostLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <section className="bg-white text-black">{children}</section>
}