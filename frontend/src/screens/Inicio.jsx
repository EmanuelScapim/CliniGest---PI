import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/Pacientes.css';
import './css/General.css'
import { BiFilter, BiUserPlus, BiTrash, BiMenu, BiX } from "react-icons/bi";
import { LuChevronsDownUp } from "react-icons/lu";
import MiniBtnType1 from '../components/buttons/MiniButtonType1';
import MiniBtnType2 from '../components/buttons/MiniButtonType2';
import Searchbar from '../components/inputs/Searchbar';
import PatientCards from '../components/PatientCards';
import {
  excluirPacientes,
  getPacientes,
  getPacientesDemonstracaoExcluidos,
} from '../data/pacientes';
import pacientesDemonstracao from '../data/pacientesDemonstracao.js';

const normalizeSearchText = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR');

const camposDeBusca = [
  { value: 'nome', label: 'Nome' },
  { value: 'dentista', label: 'Dentista' },
  { value: 'data', label: 'Data de nascimento' },
  { value: 'endereco', label: 'Endereço' },
  { value: 'id', label: 'ID' },
];

const getValorPesquisavel = (paciente, campo) => {
  switch (campo) {
    case 'dentista':
      return paciente.dentista || 'Nenhum';
    case 'data':
      return [
        paciente.nascimento,
        paciente.nascimento?.split('-').reverse().join('/'),
      ].join(' ');
    case 'endereco':
      return [
        paciente.endereco,
        paciente.logradouro,
        paciente.numero,
        paciente.complemento,
        paciente.bairro,
        paciente.cidade,
        paciente.estado,
        paciente.cep,
      ].join(' ');
    case 'id':
      return paciente.id;
    default:
      return paciente.nome;
  }
};

const getValorUniversal = (paciente) => [
  paciente.id,
  paciente.nome,
  paciente.dentista || 'Nenhum',
  paciente.nascimento,
  paciente.nascimento?.split('-').reverse().join('/'),
  paciente.createdAt,
  paciente.createdAt?.split('T')[0].split('-').reverse().join('/'),
  paciente.endereco,
  paciente.logradouro,
  paciente.numero,
  paciente.complemento,
  paciente.bairro,
  paciente.cidade,
  paciente.estado,
  paciente.cep,
  paciente.cpf,
  paciente.telefone,
  paciente.email,
].join(' ');

export default function Inicio() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [searchField, setSearchField] = useState('nome');
  const [hasSelectedSearchField, setHasSelectedSearchField] = useState(false);
  const [sortField, setSortField] = useState('nome');
  const [sortOrder, setSortOrder] = useState('asc');
  const [sortMenuLocation, setSortMenuLocation] = useState(null);
  const [selectedPatientIds, setSelectedPatientIds] = useState(() => new Set());
  const [deleteError, setDeleteError] = useState('');
  const sortMenuRef = useRef(null);
  const filterMenuRef = useRef(null);
  const [patientState, setPatientState] = useState(() => {
    try {
      return {
        pacientes: getPacientes(),
        pacientesDemonstracaoExcluidos: getPacientesDemonstracaoExcluidos(),
        loadError: '',
      };
    } catch (error) {
      return {
        pacientes: [],
        pacientesDemonstracaoExcluidos: [],
        loadError: `Não foi possível carregar os pacientes: ${error.message}`,
      };
    }
  });
  const { pacientes, pacientesDemonstracaoExcluidos, loadError } = patientState;
  useEffect(() => {
    if (!sortMenuLocation) {
      return undefined;
    }

    const closeOnOutsideClick = (event) => {
      if (!sortMenuRef.current?.contains(event.target)) {
        setSortMenuLocation(null);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [sortMenuLocation]);
  useEffect(() => {
    if (!isFilterPanelOpen) {
      return undefined;
    }

    const closeOnOutsideClick = (event) => {
      if (!filterMenuRef.current?.contains(event.target)) {
        setIsFilterPanelOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isFilterPanelOpen]);

  const pacientesDemoExcluidos = new Set(pacientesDemonstracaoExcluidos);
  const pacientesExibidos = [
    ...new Map(
      [
        ...pacientesDemonstracao.filter(
          (paciente) => !pacientesDemoExcluidos.has(paciente.id)
        ),
        ...pacientes,
      ].map((paciente) => [paciente.id, paciente])
    ).values(),
  ];
  const handlePatientSelectionChange = (patientId, isSelected) => {
    setSelectedPatientIds((currentIds) => {
      const updatedIds = new Set(currentIds);
      if (isSelected) {
        updatedIds.add(patientId);
      } else {
        updatedIds.delete(patientId);
      }
      return updatedIds;
    });
  };
  const handleDeleteSelected = () => {
    const idsToDelete = [...selectedPatientIds];
    if (!idsToDelete.length) {
      return;
    }

    const selectedNames = pacientesExibidos
      .filter((paciente) => selectedPatientIds.has(paciente.id))
      .map((paciente) => paciente.nome);
    const namesPreview = selectedNames.slice(0, 3).join(', ');
    const remainingCount = idsToDelete.length - selectedNames.length;
    const moreNames = selectedNames.length > 3
      ? ` e mais ${selectedNames.length - 3}`
      : '';
    const message = `Excluir ${idsToDelete.length} paciente(s) selecionado(s)?${
      namesPreview ? `\n\n${namesPreview}${moreNames}` : ''
    }${remainingCount > 0 ? `\n+ ${remainingCount} paciente(s)` : ''}`;

    if (!window.confirm(message)) {
      return;
    }

    try {
      const updatedPatientData = excluirPacientes(idsToDelete);
      setPatientState((currentState) => ({
        ...currentState,
        ...updatedPatientData,
      }));
      setSelectedPatientIds(new Set());
      setDeleteError('');
    } catch (error) {
      setDeleteError(`Não foi possível excluir os pacientes: ${error.message}`);
    }
  };
  const termoNormalizado = normalizeSearchText(searchTerm.trim());
  const campoDeBuscaSelecionado = camposDeBusca.find(
    ({ value }) => value === searchField
  );
  const pacientesFiltrados = pacientesExibidos.filter((paciente) => {
    const valorPesquisavel = searchField
      ? getValorPesquisavel(paciente, searchField)
      : getValorUniversal(paciente);

    return normalizeSearchText(valorPesquisavel)
      .includes(termoNormalizado);
  });
  const pacientesOrdenados = [...pacientesFiltrados].sort((pacienteA, pacienteB) => {
    let comparacao;

    if (sortField === 'id') {
      comparacao = String(pacienteA.id || '').localeCompare(
        String(pacienteB.id || ''),
        'pt-BR',
        { numeric: true }
      );
    } else if (sortField === 'nascimento' || sortField === 'criacao') {
      const campoData = sortField === 'nascimento' ? 'nascimento' : 'createdAt';
      const dataA = Date.parse(pacienteA[campoData] || '');
      const dataB = Date.parse(pacienteB[campoData] || '');
      const dataAValida = Number.isFinite(dataA);
      const dataBValida = Number.isFinite(dataB);

      if (dataAValida !== dataBValida) {
        return dataAValida ? -1 : 1;
      }

      comparacao = dataAValida ? dataA - dataB : 0;
    } else {
      comparacao = (pacienteA.nome || '').localeCompare(
        pacienteB.nome || '',
        'pt-BR',
        { sensitivity: 'base' }
      );
    }

    return sortOrder === 'asc' ? comparacao : -comparacao;
  });
  const navigate = useNavigate();
  const criteriosOrdenacao = [
    { value: 'nome', label: 'Ordem alfabética' },
    { value: 'id', label: 'ID' },
    { value: 'nascimento', label: 'Data de nascimento' },
    { value: 'criacao', label: 'Data de criação' },
  ];
  const rotulosDirecao = {
    nome: ['A-Z', 'Z-A'],
    id: ['Menor para o maior', 'Maior para o menor'],
    nascimento: ['Mais antigo para mais recente', 'Mais recente para mais antigo'],
    criacao: ['Mais antiga para mais recente', 'Mais recente para mais antiga'],
  };

  const mobileActionButtons = (
    <>
      <MiniBtnType1 type="button" className="mobile-sidebar-button" onClick={() => navigate('/cadastro-pacientes')}>
        <BiUserPlus className="icon" />Novo
      </MiniBtnType1>
      <MiniBtnType2
        type="button"
        className="mobile-sidebar-button"
        disabled={selectedPatientIds.size === 0}
        aria-label={selectedPatientIds.size
          ? `Excluir ${selectedPatientIds.size} pacientes selecionados`
          : 'Selecione pacientes para excluir'}
        onClick={handleDeleteSelected}
      >
        <BiTrash className="icon" />
        Excluir{selectedPatientIds.size ? ` (${selectedPatientIds.size})` : ''}
      </MiniBtnType2>
    </>
  );
  const renderSortControl = (location) => {
    const menuId = `patient-sort-menu-${location}`;
    const isOpen = sortMenuLocation === location;

    return (
      <div
        className="patient-sort-wrapper"
        ref={isOpen ? sortMenuRef : null}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setSortMenuLocation(null);
          }
        }}
      >
        <MiniBtnType2
          type="button"
          className="mobile-sidebar-button"
          aria-label="Abrir opções de ordenação"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setSortMenuLocation(isOpen ? null : location)}
        >
          <LuChevronsDownUp className="icon" />
          Ordenar
        </MiniBtnType2>
        <div
          id={menuId}
          className={`patient-sort-menu ${isOpen ? 'is-open' : ''}`}
          role="dialog"
          aria-label="Opções de ordenação"
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
          <fieldset>
            <legend>Ordenar por</legend>
            {criteriosOrdenacao.map(({ value, label }) => (
              <label className="patient-sort-option" key={value}>
                <input
                  type="radio"
                  name={`sort-field-${location}`}
                  value={value}
                  checked={sortField === value}
                  onChange={() => setSortField(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Direção</legend>
            {['asc', 'desc'].map((order, index) => (
              <label className="patient-sort-option" key={order}>
                <input
                  type="radio"
                  name={`sort-order-${location}`}
                  value={order}
                  checked={sortOrder === order}
                  onChange={() => setSortOrder(order)}
                />
                {rotulosDirecao[sortField][index]}
              </label>
            ))}
          </fieldset>
        </div>
      </div>
    );
  };

  return (
    <main>
      <form action="#" id="form" onSubmit={(event) => event.preventDefault()}>

        <div className="title-header">
          <a href="#">
            <h1 className='title'>Pacientes</h1>
          </a>

          <div className="action-buttons" id="pac-action-buttons">
            <div
              id="searchbar-group"
              ref={isFilterPanelOpen ? filterMenuRef : null}
            >
              <Searchbar
                id="searchbar"
                className="searchbar"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={campoDeBuscaSelecionado
                  ? `Buscar por ${campoDeBuscaSelecionado.label.toLocaleLowerCase('pt-BR')}...`
                  : 'Buscar pacientes...'}
                ariaLabel={campoDeBuscaSelecionado
                  ? `Buscar pacientes por ${campoDeBuscaSelecionado.label.toLocaleLowerCase('pt-BR')}`
                  : 'Buscar pacientes em todos os campos'}
              />
              <MiniBtnType2
                type="button"
                className={`mobile-action-button ${hasSelectedSearchField ? 'filter-selected' : ''}`}
                aria-label={isFilterPanelOpen
                  ? 'Fechar filtros'
                  : campoDeBuscaSelecionado
                    ? `Filtrar por ${campoDeBuscaSelecionado.label}`
                    : 'Busca universal ativa; abrir filtros'}
                aria-expanded={isFilterPanelOpen}
                aria-pressed={hasSelectedSearchField}
                aria-controls="patient-filter-panel"
                onClick={() => setIsFilterPanelOpen((isOpen) => !isOpen)}
              >
                <BiFilter className="icon" />
              </MiniBtnType2>
              <div
                id="patient-filter-panel"
                className={`patient-filter-menu ${isFilterPanelOpen ? 'is-open' : ''}`}
                role="group"
                aria-label="Filtrar pacientes por"
                aria-hidden={!isFilterPanelOpen}
                inert={!isFilterPanelOpen}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setIsFilterPanelOpen(false);
                  }
                }}
              >
                <button
                  type="button"
                  className="patient-filter-close"
                  aria-label="Fechar menu de filtros"
                  onClick={() => setIsFilterPanelOpen(false)}
                >
                  <BiX className="icon" aria-hidden="true" />
                </button>
                {camposDeBusca.map(({ value, label }) => (
                  <label className="patient-filter-option" key={value}>
                    <input
                      type="radio"
                      name="patient-search-field"
                      value={value}
                      checked={searchField === value}
                      onChange={() => {
                        setSearchField(value);
                        setHasSelectedSearchField(true);
                        setIsFilterPanelOpen(false);
                      }}
                    />
                    {label}
                  </label>
                ))}
                <MiniBtnType2
                  type="button"
                  className="patient-filter-clear"
                  onClick={() => {
                    setSearchField(null);
                    setHasSelectedSearchField(false);
                    setIsFilterPanelOpen(false);
                  }}
                >
                  Limpar filtros
                </MiniBtnType2>
              </div>
            </div>

            <div id="desktop-actions">
              {renderSortControl('desktop')}
              {mobileActionButtons}
            </div>

            <div id="mobile-menu-wrapper">
              <MiniBtnType2
                id="menu-button"
                className="mobile-action-button"
                type="button"
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-action-menu"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <BiMenu className="icon" />
              </MiniBtnType2>

              <button
                id="mobile-sidebar-backdrop"
                className={isMobileMenuOpen ? 'visible' : ''}
                type="button"
                aria-label="Fechar menu de ações"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-hidden={!isMobileMenuOpen}
                tabIndex={isMobileMenuOpen ? 0 : -1}
              ></button>

              <aside
                id="mobile-sidebar"
                className={isMobileMenuOpen ? 'open' : ''}
                aria-hidden={!isMobileMenuOpen}
                inert={!isMobileMenuOpen}
              >
                <div className="mobile-sidebar-header">
                  <MiniBtnType2
                    id="mobile-sidebar-close"
                    className="mobile-sidebar-close"
                    onClick={() => setIsMobileMenuOpen(false)}
                    type="button"
                  >
                    <BiX className="icon" />
                    Fechar
                  </MiniBtnType2>
                </div>
                <div id="mobile-action-menu" className="mobile-action-menu">
                  {mobileActionButtons}
                  {renderSortControl('mobile')}
                </div>
              </aside>
            </div>
          </div>
        </div>

        <div id="lista-pacientes" className="patient-list">
          {deleteError && (
            <p className="patient-list-message" role="alert">{deleteError}</p>
          )}
          {loadError ? (
            <p className="patient-list-message" role="alert">{loadError}</p>
          ) : (
            <>
              {pacientesOrdenados.length ? (
                <PatientCards
                  patients={pacientesOrdenados}
                  selectedPatientIds={selectedPatientIds}
                  onSelectionChange={handlePatientSelectionChange}
                  onEdit={(selectedPatient) => navigate('/cadastro-pacientes', {
                    state: { paciente: selectedPatient },
                  })}
                />
              ) : (
                <p className="patient-list-message">
                  Nenhum paciente corresponde à busca ou aos filtros selecionados.
                </p>
              )}
            </>
          )}
        </div>
      </form>
    </main>
  )
}