import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { CitaForm } from '../components/citas/CitaForm';
import { PageLoader } from '../components/ui/Spinner';
import { useCita } from '../hooks/useCitas';

export function EditarCitaPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: cita, isLoading, isError } = useCita(id);

  if (isLoading) return <PageLoader />;

  if (isError || !cita) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center gap-4">
        <p className="text-gray-500 text-sm">No se pudo cargar la cita.</p>
        <Button variant="outline" onClick={() => navigate('/')}>
          <ArrowLeft size={15} />
          Volver al dashboard
        </Button>
      </div>
    );
  }

  if (cita.estado !== 'AGENDADA') {
    return (
      <div className="flex flex-col flex-1 items-center justify-center gap-4">
        <div className="text-center">
          <p className="text-gray-700 font-medium mb-1">Esta cita no puede modificarse</p>
          <p className="text-gray-400 text-sm">
            Solo se pueden editar citas con estado <strong>AGENDADA</strong>.
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate('/')}>
          <ArrowLeft size={15} />
          Volver al dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header
        title="Editar / Reprogramar Cita"
        subtitle={`Paciente: ${cita.pacienteNombre}`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft size={15} />
            Volver
          </Button>
        }
      />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-4xl w-full mx-auto">
        <CitaForm citaExistente={cita} />
      </div>
    </div>
  );
}
