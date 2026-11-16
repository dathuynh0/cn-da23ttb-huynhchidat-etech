import { Button } from '@/components/ui/button'
import notfound from '../../assets/404.png'
import { Home } from 'lucide-react'
import { useEffect } from 'react'

const NotFound = () => {
    useEffect(() => {
        document.title = '404'
    }, [])

    return (
        <div className='bg-white min-h-screen flex flex-col items-center justify-center'>
            <img 
                className='max-w-md'
                src={notfound} 
                alt="Not Found" 
            />
            <Button
                variant={'ghost'}
                size={'lg'}
                className={'bg-blue-900 text-white'}
                onClick={() => window.location.href='/'}
            >
                <Home/> Quay lại trang chủ
            </Button>
        </div>
    )
}

export default NotFound