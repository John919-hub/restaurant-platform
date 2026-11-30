export interface MenuItem {
    id: string;
    name: string;
    price: number;  // whole shillings
    category: string;
    available: boolean;
    outOfStock?: boolean;  // true when the ingredients for one portion are not in stock
}