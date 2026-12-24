function FutureFeatureCard({ nomeFeat }: { nomeFeat: string }) {
  return (
    <div className="border-2 border-dashed border-edge-strong rounded-xl p-8 text-center flex flex-col justify-center items-center h-32 bg-surface">
      <span className="text-muted font-medium">Em breve: {nomeFeat}</span>
    </div>
  )
}
export default FutureFeatureCard
