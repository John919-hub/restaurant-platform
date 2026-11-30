import type { MenuItem } from "../menu/types";

export interface CartLine {
    item: MenuItem;
    quantity: number;
}