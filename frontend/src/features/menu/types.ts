export interface MenuItem {
    id: string;
    name: string;
    price: number;
    category: string;
    available: boolean;
    outOfStock?: boolean;
}