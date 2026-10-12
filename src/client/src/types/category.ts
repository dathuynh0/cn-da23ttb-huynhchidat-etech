import type { Avatar } from "./user";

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