import type { Avatar } from "./user";

interface Address {
    province: string;
    ward: string;
    detail: string;
}

export interface Category {
    _id: string;
    parentId: string;
    name: string;
    description: string;
    image: Avatar;
    slug: string;
    status: string;
    productCount: number;
    totalProductCount: number;
    children: Category[];
}

export interface Supplier {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address: Address;
    status: string;
}