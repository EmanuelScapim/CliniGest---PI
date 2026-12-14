import { Routes, Route } from 'react-router-dom';
import Login from './screens/Login';
import TelaInicio from './screens/Inicio';
import CadastroPacientes from './screens/CadastroPacientes';
import DashboardLayout from './hooks/DashboardLayout';

function App() {
  return (
    <Routes>
      {/* Tela de Login sem Header/Sidebar */}
      <Route path="/" element={<Login />} />

      {/* Tela com Layout completo */}
      <Route element={<DashboardLayout />}>
        <Route path="/inicio" element={<TelaInicio />} />
        <Route path="/cadastro-pacientes" element={<CadastroPacientes />} />
        {/* Futuras telas como /pacientes entrarão aqui */}
      </Route>
    </Routes>
  );
}

export default App;