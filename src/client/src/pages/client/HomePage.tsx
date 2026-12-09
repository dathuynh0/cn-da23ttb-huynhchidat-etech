import Benefit from "@/components/client/Benefit";
import Category from "@/components/client/Category"
import PostHomePage from "@/components/client/PostHomePage";
import ProductList from "@/components/client/ProductList";
import SlidePage from "@/components/client/Slide"
import api from "@/lib/axios"
import type { Post, Slide, Variant } from "@/types/other";
import { useEffect, useState } from "react"


interface HomePage {
    _id: string;
    name: string;
    slug: string;
    categoryId: {
        name: string;
    }
    image: {
        url: string;
    },
    ratingAvg: number;
    variants: Variant;
}

const HomePage = () => {
    const [bestsellers, setBestsellers] = useState<HomePage[]>([])
    const [hots, setHots] = useState<HomePage[]>([])
    const [news, setNews] = useState<HomePage[]>([])
    const [phones, setPhones] = useState<HomePage[]>([])
    const [laptops, setLaptops] = useState<HomePage[]>([])
    const [accessories, setAccessories] = useState<HomePage[]>([])
    const [posts, setPosts] = useState<Post[]>([])
    const [slides, setSlides] = useState<Slide[]>([])

    const fetchData = async () => {
        const response = await api.get('/slides')
        setSlides(response.data.slides)
    }
    
    useEffect(() => {
        fetchData()
    }, [])

    useEffect(() => {
        const fetchDataHomePage = async () => {
            const response = await api.get('/products/home-page')
            console.log(response.data)
            setBestsellers(response.data.bestsellers)
            setNews(response.data.news)
            setHots(response.data.hots)
            setPhones(response.data.phones)
            setLaptops(response.data.laptops)
            setAccessories(response.data.accessories)
            setPosts(response.data.posts)
        }

        fetchDataHomePage()
    }, [])

    useEffect(() => {
        document.title = 'Trang chủ - E Tech'
    }, [])

    return (
        <section className="space-y-8">
            <SlidePage slides={slides}/>
            <Benefit/>
            { bestsellers.length !== 0 && <ProductList title="Sản phẩm bán chạy" data={bestsellers} /> }
            <Category/>
            { hots.length !== 0 && <ProductList title="Sản phẩm hot" data={hots}/> }
            { news.length !== 0 && <ProductList title="Sản phẩm mới" data={news}/> }
            { phones.length !== 0 && <ProductList title="Điện thoại" data={phones}/> }
            { laptops.length !== 0 && <ProductList title="Laptop" data={laptops}/> }
            { accessories.length !== 0 && <ProductList title="Phụ kiện" data={accessories}/> }
            <PostHomePage posts={posts}/>
        </section>
    )
}

export default HomePage