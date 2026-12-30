import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, Trophy, X } from 'lucide-react'
import { useToast } from '../../hooks/useToast'

const TOAST_STYLES = {
  success: {
    border: 'border-emerald-400/40',
    iconBg: 'bg-emerald-500/15 text-emerald-300',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-rose-400/40',
    iconBg: 'bg-rose-500/15 text-rose-300',
    Icon: AlertCircle,
  },
  info: {
    border: 'border-cyan-400/40',
    iconBg: 'bg-cyan-500/15 text-cyan-300',
    Icon: Info,
  },
  achievement: {
    border: 'border-amber-400/55 shadow-[0_0_24px_rgba(245,158,11,0.28)]',
    iconBg: 'bg-amber-500/20 text-amber-300',
    Icon: Trophy,
  },
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast()

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-3 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      <AnimatePresence>
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.type] || TOAST_STYLES.info
          const Icon = style.Icon
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 60, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.94 }}
              transition={{ duration: 0.24 }}
              className={`pointer-events-auto glass-panel border ${style.border} rounded-2xl p-3.5 flex items-start gap-3`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-display font-bold tracking-wide text-white uppercase">
                  {item.title}
                </p>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{item.message}</p>
              </div>
              <button
                onClick={() => removeToast(item.id)}
                className="text-slate-500 hover:text-white transition-colors p-1 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
