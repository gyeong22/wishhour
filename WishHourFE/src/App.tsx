
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router/router';
import { AppProvider } from './app/providers/AppProvider';

function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
}

export default App;