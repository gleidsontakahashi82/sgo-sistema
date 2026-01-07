import React, { useState } from 'react';
import { LayoutDashboard, FileText, MapPin, Package, Plus, LogOut, Menu, X, BarChart3, User as UserIcon, Loader2 } from 'lucide-react';
import { Location, ContractItem, ServiceOrder, ActiveTab } from './types';
import Dashboard from './components/Dashboard';
import OSList from './components/OSList';
import OSForm from './components/OSForm';
import Reports from './components/Reports';
import Login from './components/Login';
import LocationForm from './components/LocationForm';
import ItemForm from './components/ItemForm';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useLocations } from './hooks/useLocations';
import { useItems } from './hooks/useItems';
import { useOrders } from './hooks/useOrders';

type ActiveTab = 'dashboard' | 'os' | 'locations' | 'catalog' | 'reports';

const AuthenticatedApp: React.FC = () => {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [showOSForm, setShowOSForm] = useState(false);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingOS, setEditingOS] = useState<ServiceOrder | null>(null);

  const { locations, loading: loadingLocs, createLocation, deleteLocation } = useLocations();
  const { items, loading: loadingItems, createItem, deleteItem } = useItems();
  const { orders, loading: loadingOrders, createOrder, attestOrder, updateOrder, deleteOrder } = useOrders();

  // Calcular saldos dinamicamente
  const itemsWithBalance = items.map(item => {
    const usage = orders
      .filter(o => o.contractItemId === item.id)
      .reduce((sum, o) => sum + o.quantity, 0);
    return {
      ...item,
      used: usage,
      balance: item.estimatedQuantity - usage
    };
  });

  const handleCreateOrUpdateOS = async (osData: Omit<ServiceOrder, 'id' | 'isAttested'>) => {
    try {
      if (editingOS) {
        await updateOrder(editingOS.id, osData);
      } else {
        await createOrder(osData);
      }
      setShowOSForm(false);
      setEditingOS(null);
      setActiveTab('os');
    } catch (error) {
      alert('Erro na operação: ' + error);
    }
  };

  const handleCreateLocation = async (locData: Omit<Location, 'id'>) => {
    try {
      if (createLocation) await createLocation(locData);
      setShowLocationForm(false);
    } catch (error) {
      alert('Erro ao criar local: ' + error);
    }
  };

  const handleCreateItem = async (itemData: Omit<ContractItem, 'id' | 'used' | 'balance'>) => {
    try {
      if (createItem) await createItem(itemData);
      setShowItemForm(false);
    } catch (error) {
      alert('Erro ao criar item: ' + error);
    }
  };

  const handleEditInit = (os: ServiceOrder) => {
    setEditingOS(os);
    setShowOSForm(true);
  };

  const handleDeleteOS = async (id: string) => {
    try {
      await deleteOrder(id);
    } catch (error) {
      alert('Erro ao excluir: ' + error);
    }
  };

  const handleDeleteLocation = async (id: string) => {
    try {
      if (deleteLocation) {
        if (window.confirm('Tem certeza? Isso não apagará o histórico de OS deste local, mas pode afetar novos lançamentos.')) {
          await deleteLocation(id);
        }
      }
    } catch (error) {
      alert('Erro ao excluir local: ' + error);
    }
  }

  const handleDeleteItem = async (id: string) => {
    try {
      if (deleteItem) {
        if (window.confirm('Tem certeza? Isso afetará relatórios históricos!')) {
          await deleteItem(id);
        }
      }
    } catch (error) {
      alert('Erro ao excluir item: ' + error);
    }
  }

  const handleAttestOS = async (id: string, attestData: { attestDate: string; paymentMonth: string; paymentProcess: string }) => {
    try {
      await attestOrder(id, attestData);
    } catch (error) {
      alert('Erro ao atestar OS: ' + error);
    }
  };

  const NavItem = ({ id, icon: Icon, label }: { id: ActiveTab; icon: any; label: string }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setShowOSForm(false);
        setShowLocationForm(false);
        setShowItemForm(false);
        setEditingOS(null);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === id && !showOSForm && !showLocationForm && !showItemForm
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
          : 'text-gray-500 hover:bg-blue-50 hover:text-blue-600'
        }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
      {sidebarOpen ? null : <div className="absolute left-16 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">{label}</div>}
    </button>
  );

  const isLoading = loadingLocs || loadingItems || loadingOrders;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={48} />
        <p className="ml-4 text-slate-500 font-medium">Carregando dados...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-20'
          } bg-white border-r border-gray-100 transition-all duration-300 flex flex-col fixed h-full z-20 no-print`}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">G</div>
              <h1 className="text-xl font-bold tracking-tight text-gray-800">SGO</h1>
            </div>
          ) : (
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mx-auto">G</div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden text-gray-400">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="os" icon={FileText} label="Ordens de Serviço" />
          <NavItem id="catalog" icon={Package} label="Itens Contratados" />
          <NavItem id="locations" icon={MapPin} label="Unidades" />
          <NavItem id="reports" icon={BarChart3} label="Relatórios / Pagto" />
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-2">
          {sidebarOpen && user && (
            <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-lg border border-slate-100 mb-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <UserIcon size={16} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-700 truncate w-32">{user.name || user.email}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">{user.role}</span>
              </div>
            </div>
          )}
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="font-medium">Sair do SGO</span>}
          </button>
        </div>
      </aside>

      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'} p-8 print:m-0 print:p-0`}>
        <header className="flex justify-between items-center mb-10 no-print">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {showOSForm ? (editingOS ? 'Editar Ordem' : 'Nova Emissão') :
                showLocationForm ? 'Nova Unidade' :
                  showItemForm ? 'Novo Item de Contrato' :
                    activeTab === 'dashboard' ? 'Painel de Gestão' :
                      activeTab === 'os' ? 'Gestão de Ordens' :
                        activeTab === 'locations' ? 'Lista de Unidades' :
                          activeTab === 'reports' ? 'Fechamento de Pagamento' : 'Itens Contratados'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">Conectado como {user?.email}</p>
          </div>

          {/* Botões de Ação Dinâmicos */}
          <div className="flex gap-2">
            {!showOSForm && !showLocationForm && !showItemForm && (
              <>
                {activeTab === 'locations' && (
                  <button
                    onClick={() => setShowLocationForm(true)}
                    className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-purple-700 shadow-xl shadow-purple-100 transition-all active:scale-95"
                  >
                    <Plus size={20} />
                    <span>Adicionar Unidade</span>
                  </button>
                )}
                {activeTab === 'catalog' && (
                  <button
                    onClick={() => setShowItemForm(true)}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95"
                  >
                    <Plus size={20} />
                    <span>Novo Item</span>
                  </button>
                )}

                <button
                  onClick={() => { setShowOSForm(true); setEditingOS(null); }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95"
                >
                  <Plus size={20} />
                  <span>Emitir Nova OS</span>
                </button>
              </>
            )}
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {showOSForm ? (
            <OSForm
              locations={locations}
              items={itemsWithBalance}
              onSubmit={handleCreateOrUpdateOS}
              onCancel={() => { setShowOSForm(false); setEditingOS(null); }}
              initialData={editingOS}
            />
          ) : showLocationForm ? (
            <LocationForm
              onSubmit={handleCreateLocation}
              onCancel={() => setShowLocationForm(false)}
            />
          ) : showItemForm ? (
            <ItemForm
              onSubmit={handleCreateItem}
              onCancel={() => setShowItemForm(false)}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && <Dashboard items={itemsWithBalance} orders={orders} />}
              {activeTab === 'os' && (
                <OSList
                  orders={orders}
                  locations={locations}
                  items={items}
                  onAttest={handleAttestOS}
                  onDelete={handleDeleteOS}
                  onEdit={handleEditInit}
                />
              )}
              {activeTab === 'reports' && <Reports orders={orders} items={items} locations={locations} />}

              {activeTab === 'catalog' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                          <th className="px-6 py-4 font-medium">Categoria</th>
                          <th className="px-6 py-4 font-medium">Descrição</th>
                          <th className="px-6 py-4 font-medium text-right">Original</th>
                          <th className="px-6 py-4 font-medium text-right">Utilizado</th>
                          <th className="px-6 py-4 font-medium text-right">Saldo</th>
                          <th className="px-6 py-4 font-medium text-right">V. Unit.</th>
                          <th className="px-4 py-4 font-medium text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {itemsWithBalance.map(item => (
                          <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${item.category === 'Jardinagem' ? 'bg-green-100 text-green-700' :
                                  item.category === 'Diarista' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                }`}>
                                {item.category}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium">{item.description}</td>
                            <td className="px-6 py-4 text-sm text-right">{item.estimatedQuantity}</td>
                            <td className="px-6 py-4 text-sm text-right text-red-500 font-medium">{item.used}</td>
                            <td className="px-6 py-4 text-sm text-right font-bold text-green-600">{item.balance}</td>
                            <td className="px-6 py-4 text-sm text-right">
                              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.unitValueWithBDI)}
                            </td>
                            <td className="px-4 py-4 text-right">
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="text-gray-300 hover:text-red-500 transition-colors"
                                title="Excluir item"
                              >
                                <X size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'locations' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {locations.map(loc => (
                    <div key={loc.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative group">
                      <button
                        onClick={() => handleDeleteLocation(loc.id)}
                        className="absolute top-4 right-4 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Excluir local"
                      >
                        <X size={16} />
                      </button>
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                          <MapPin size={24} />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{loc.city}</span>
                      </div>
                      <h4 className="text-lg font-bold text-gray-900 mb-2">{loc.name}</h4>
                      <p className="text-xs text-gray-500 mb-4">{loc.address}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

const MainSwitch = () => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-blue-500" size={48} />
          <p className="text-slate-400 text-sm font-medium">Inicializando SGO...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return <AuthenticatedApp />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainSwitch />
    </AuthProvider>
  );
};

export default App;
