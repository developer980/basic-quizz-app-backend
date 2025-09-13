export default function getRoutes(app: any) {
  app.get("/auth/register", (req: any, res: any) => {
    res.send("Hello World!");
  });
}
