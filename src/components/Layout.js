import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import Navbar from "./Navbar.js";
import Footer from "./Footer.js";
const Layout = ({ children }) => (_jsxs("div", { className: "flex flex-col min-h-screen", children: [_jsx(Navbar, {}), _jsx("main", { className: "flex-1", children: children }), _jsx(Footer, {})] }));
export default Layout;
