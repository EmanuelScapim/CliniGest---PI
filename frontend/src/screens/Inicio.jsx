import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/Pacientes.css';
import './css/General.css'
import { BiFilter, BiUserPlus, BiTrash, BiMenu, BiX } from "react-icons/bi";
import { LuChevronsDownUp } from "react-icons/lu";
import MiniBtnType1 from '../components/buttons/MiniButtonType1';
import MiniBtnType2 from '../components/buttons/MiniButtonType2';
import Searchbar from '../components/inputs/Searchbar';
import PatientCard from '../components/PatientCard';
import { getPacientes } from '../data/pacientes';

const pacientesDemonstracao = [
  {
    id: '0001',
    nome: 'Ana Souza',
    nascimento: '1992-03-14',
    cpf: '12345678901',
    telefone: '11987654321',
    email: 'ana.souza@example.com',
    endereco: 'Rua das Flores, 120 - Jardim América - São Paulo - SP - 01310-000',
    logradouro: 'Rua das Flores',
    numero: '120',
    complemento: '',
    bairro: 'Jardim América',
    cidade: 'São Paulo',
    estado: 'SP',
    cep: '01310-000',
    foto: '',
  },
  {
    id: '0002',
    nome: 'Bruno Lima',
    nascimento: '1985-09-22',
    cpf: '23456789012',
    telefone: '11976543210',
    email: 'bruno.lima@example.com',
    endereco: 'Av. Central, 45 - Centro - Campinas - SP - 13010-000',
    logradouro: 'Av. Central',
    numero: '45',
    complemento: '',
    bairro: 'Centro',
    cidade: 'Campinas',
    estado: 'SP',
    cep: '13010-000',
    foto: '',
  },
  {
    id: '0003',
    nome: 'Carla Mendes',
    nascimento: '2000-01-08',
    cpf: '34567890123',
    telefone: '81987654321',
    email: 'carla.mendes@example.com',
    endereco: 'Rua do Sol, 890 - Boa Vista - Recife - PE - 50050-000',
    logradouro: 'Rua do Sol',
    numero: '890',
    complemento: '',
    bairro: 'Boa Vista',
    cidade: 'Recife',
    estado: 'PE',
    cep: '50050-000',
    foto: '',
  },
];

const normalizeSearchText = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR');

export default function Inicio() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [sortField, setSortField] = useState('nome');
  const [sortOrder, setSortOrder] = useState('asc');
  const [sortMenuLocation, setSortMenuLocation] = useState(null);
  const sortMenuRef = useRef(null);
  const [filters, setFilters] = useState({
    name: '',
    dentist: '',
    location: '',
    birthDateFrom: '',
    birthDateTo: '',
  });
  const [patientState] = useState(() => {
    try {
      return { pacientes: getPacientes(), loadError: '' };
    } catch (error) {
      return {
        pacientes: [],
        loadError: `Não foi possível carregar os pacientes: ${error.message}`,
      };
    }
  });
  const { pacientes, loadError } = patientState;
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

  const pacientesExibidos = [
    ...new Map(
      [...pacientesDemonstracao, ...pacientes].map((paciente) => [paciente.id, paciente])
    ).values(),
  ];
  const termoNormalizado = normalizeSearchText(searchTerm.trim());
  const dentists = [...new Set(
    pacientesExibidos.map((paciente) => paciente.dentista || 'Nenhum')
  )];
  const pacientesFiltrados = pacientesExibidos.filter((paciente) => {
    const camposPesquisaveis = [
      paciente.id,
      paciente.nome,
      paciente.nascimento,
      paciente.nascimento?.split('-').reverse().join('/'),
      paciente.cpf,
      paciente.telefone,
      paciente.email,
      paciente.endereco,
      paciente.dentista || 'Nenhum',
    ];

    const dataNascimento = paciente.nascimento || '';
    const localidade = normalizeSearchText([
      paciente.cidade,
      paciente.estado,
      paciente.endereco,
    ].join(' '));
    const dentista = normalizeSearchText(paciente.dentista || 'Nenhum');

    return camposPesquisaveis.some((campo) =>
      normalizeSearchText(campo).includes(termoNormalizado)
    )
      && normalizeSearchText(paciente.nome).includes(normalizeSearchText(filters.name.trim()))
      && (!filters.dentist || dentista === normalizeSearchText(filters.dentist))
      && localidade.includes(normalizeSearchText(filters.location.trim()))
      && (!filters.birthDateFrom || dataNascimento >= filters.birthDateFrom)
      && (!filters.birthDateTo || dataNascimento <= filters.birthDateTo);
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

  const updateFilter = (name, value) => {
    setFilters((currentFilters) => ({ ...currentFilters, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      name: '',
      dentist: '',
      location: '',
      birthDateFrom: '',
      birthDateTo: '',
    });
  };

  const mobileActionButtons = (
    <>
      <MiniBtnType1 type="button" className="mobile-sidebar-button" onClick={() => navigate('/cadastro-pacientes')}>
        <BiUserPlus className="icon" />Novo
      </MiniBtnType1>
      <MiniBtnType2 type="button" className="mobile-sidebar-button">
        <BiTrash className="icon" />Excluir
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
        {isOpen && (
          <div
            id={menuId}
            className="patient-sort-menu"
            role="dialog"
            aria-label="Opções de ordenação"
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
        )}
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
            <div id="searchbar-group">
              <Searchbar
                id="searchbar"
                className="searchbar"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <MiniBtnType2
                type="button"
                className="mobile-action-button"
                aria-label={isFilterPanelOpen ? 'Fechar filtros' : 'Abrir filtros'}
                aria-expanded={isFilterPanelOpen}
                aria-controls="patient-filter-panel"
                onClick={() => setIsFilterPanelOpen((isOpen) => !isOpen)}
              >
                <BiFilter className="icon" />
              </MiniBtnType2>
              {isFilterPanelOpen && (
                <div id="patient-filter-panel" className="patient-filter-panel">
                  <label>
                    Nome
                    <input
                      type="text"
                      value={filters.name}
                      onChange={(event) => updateFilter('name', event.target.value)}
                    />
                  </label>
                  <label>
                    Dentista
                    <select
                      value={filters.dentist}
                      onChange={(event) => updateFilter('dentist', event.target.value)}
                    >
                      <option value="">Todos</option>
                      {dentists.map((dentist) => (
                        <option key={dentist} value={dentist}>{dentist}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Cidade ou estado
                    <input
                      type="text"
                      value={filters.location}
                      onChange={(event) => updateFilter('location', event.target.value)}
                    />
                  </label>
                  <div className="patient-filter-date-range">
                    <label>
                      Nascimento a partir de
                      <input
                        type="date"
                        value={filters.birthDateFrom}
                        onChange={(event) => updateFilter('birthDateFrom', event.target.value)}
                      />
                    </label>
                    <label>
                      Até
                      <input
                        type="date"
                        value={filters.birthDateTo}
                        onChange={(event) => updateFilter('birthDateTo', event.target.value)}
                      />
                    </label>
                  </div>
                  <MiniBtnType2
                    type="button"
                    className="patient-filter-clear"
                    onClick={clearFilters}
                  >
                    Limpar filtros
                  </MiniBtnType2>
                </div>
              )}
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
          {loadError ? (
            <p className="patient-list-message" role="alert">{loadError}</p>
          ) : (
            <>
              {pacientesOrdenados.length ? pacientesOrdenados.map((paciente) => (
                <PatientCard
                  key={paciente.id}
                  patient={paciente}
                  onEdit={(selectedPatient) => navigate('/cadastro-pacientes', {
                    state: { paciente: selectedPatient },
                  })}
                />
              )) : (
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