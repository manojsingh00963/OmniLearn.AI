// if (import.meta.env.VITE_MAINTENANCE_MODE === 'true') {
//   document.body.innerHTML = `
//      <h1 style="
//       text-align:center;
//       margin-top:20%;
//       font-family:sans-serif;
//       color:red;
//     ">
//       ⚠️ All content has been removed ⚠️
//     </h1>`;
//   throw new Error("Maintenance mode active");
// }


import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux';
import { store } from './redux/store';



createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
