import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { CitaForm } from '../components/citas/CitaForm';

export function NuevaCitaPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header
        title="Nueva Cita"
        subtitle="Completa los datos para agendar una cita médica"
        actions={
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft size={15} />
            Volver
          </Button>
        }
      />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-4xl w-full mx-auto">
        <CitaForm />
      </div>
    </div>
  );
}
