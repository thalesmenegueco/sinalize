function FutureFeatureCard({ nomeFeat }: { nomeFeat: string }) {
  return (
    <div className="future-feature-card min-w-0 border-2 border-dashed border-edge-strong rounded-xl p-4 sm:p-8 text-center flex flex-col justify-center items-center min-h-24 sm:min-h-32 bg-surface">
      <span className="text-muted font-medium max-w-full wrap-anywhere">Em breve: {nomeFeat}</span>
    </div>
  )
}
export default FutureFeatureCard
