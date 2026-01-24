import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default function MainHomePage() {
    redirect('/boards')
}
