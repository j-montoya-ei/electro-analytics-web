import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AppShell from '@/components/AppShell'

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Segunda barrera además del proxy: sin sesión no se muestra nada
  if (!user) redirect('/login')

  return <AppShell userEmail={user.email}>{children}</AppShell>
}
