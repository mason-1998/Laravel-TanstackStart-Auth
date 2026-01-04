import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { useMutation } from '@tanstack/react-query'
import { redirect } from '@tanstack/router-core'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'

const serverTest = createServerFn({ method: 'GET' }).handler(async () => {
  const res = await axios.get('api/test')
  return res.data
})

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const serverTestFn = useServerFn(serverTest)
  const testServer = useMutation({
    mutationFn: () => serverTestFn(),
    onError: (error) => {
      console.log(error)
    }
  })

  return (
    <div className="flex flex-col items-center justify-center gap-y-3 min-h-screen">
      <Button onClick={() => testServer.mutate()}>Test Connection</Button>
      <p>{testServer.data?.message}</p>
      <Button asChild>
        <Link to="/signup">Go to Auth Page</Link>
      </Button>
    </div>
  )
}
