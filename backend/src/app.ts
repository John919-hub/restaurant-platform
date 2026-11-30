import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { menusRouter } from "./modules/menus/menus.routes";
import { ordersRouter } from "./modules/orders/orders.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { reservationsRouter } from "./modules/reservations/reservations.routes";
import { supportRouter } from "./modules/support/support.routes";
import { paymentsRouter } from "./modules/payments/payments.route";
import { inventoryRouter } from "./modules/inventory/inventory.routes";
import { customersRouter } from "./modules/customers/customers.routes";
import { tablesRouter } from "./modules/tables/tables.routes";

const app = express();


app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "restaurant-api" });
});


app.use("/api/menu", menusRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/auth", authRouter);
app.use("/api/reservations", reservationsRouter);
app.use("/api/support", supportRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/inventory", inventoryRouter);
app.use("/api/customer-auth", customersRouter);
app.use("/api/tables", tablesRouter);



app.use(notFoundHandler);

app.use(errorHandler);

export default app;