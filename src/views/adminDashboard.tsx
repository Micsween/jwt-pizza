import React from 'react';
import View from './view';
import { useNavigate } from 'react-router-dom';
import NotFound from './notFound';
import Button from '../components/button';
import { pizzaService } from '../service/service';
import { Franchise, FranchiseList, Role, Store, User } from '../service/pizzaService';
import { TrashIcon } from '../icons';
import UsersTable from '../components/usersTable';

interface Props {
  user: User | null;
}

export default function AdminDashboard(props: Props) {
  const navigate = useNavigate();
  const [franchiseList, setFranchiseList] = React.useState<FranchiseList>({ franchises: [], more: false });
  const [franchisePage, setFranchisePage] = React.useState(0);
  const filterFranchiseRef = React.useRef<HTMLInputElement>(null);
  const [tab, setTab] = React.useState<'franchises' | 'users' | 'chaos'>('franchises');
  // TEMPORARY (chaos testing drill). The service can't report the current
  // state, so it's unknown (null) until this page sets it.
  const [chaos, setChaos] = React.useState<boolean | null>(null);
  const [chaosError, setChaosError] = React.useState('');

  async function changeChaos(enabled: boolean) {
    setChaosError('');
    try {
      setChaos(await pizzaService.setChaos(enabled));
    } catch (error) {
      setChaosError((error as Error).message);
    }
  }

  React.useEffect(() => {
    (async () => {
      setFranchiseList(await pizzaService.getFranchises(franchisePage, 3, '*'));
    })();
  }, [props.user, franchisePage]);

  function createFranchise() {
    navigate('/admin-dashboard/create-franchise');
  }

  async function closeFranchise(franchise: Franchise) {
    navigate('/admin-dashboard/close-franchise', { state: { franchise: franchise } });
  }

  async function closeStore(franchise: Franchise, store: Store) {
    navigate('/admin-dashboard/close-store', { state: { franchise: franchise, store: store } });
  }

  async function filterFranchises() {
    setFranchiseList(await pizzaService.getFranchises(franchisePage, 10, `*${filterFranchiseRef.current?.value}*`));
  }

  let response = <NotFound />;
  if (Role.isRole(props.user, Role.Admin)) {
    response = (
      <View title="Mama Ricci's kitchen">
        <div role="tablist" className="--prevent-on-load-init flex justify-center gap-2 pt-4">
          {(['franchises', 'users', 'chaos'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={`px-4 py-1 text-sm font-semibold capitalize border-b-2 ${tab === t ? 'border-orange-400 text-orange-400' : 'border-transparent text-neutral-300 hover:text-dominos-link'}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'users' && (
          <div className="text-start py-8 px-4 sm:px-6 lg:px-8">
            <h3 className="text-jwt-brown text-xl">Users</h3>
            <UsersTable />
          </div>
        )}
        {tab === 'chaos' && (
          <div className="text-start py-8 px-4 sm:px-6 lg:px-8">
            <h3 className="text-jwt-brown text-xl">Chaos testing</h3>
            <p className="text-neutral-300 text-sm my-2">While chaos is on, about half of all pizza orders fail with a 500 error. Turn it off when the drill is over.</p>
            <p className="text-neutral-100 my-4" data-testid="chaosState">
              Chaos is{' '}
              {chaos === null ? (
                <span className="text-dominos-gray-500">unknown until you set it here</span>
              ) : (
                <span className={`font-semibold ${chaos ? 'text-dominos-red' : 'text-orange-400'}`}>{chaos ? 'on' : 'off'}</span>
              )}
            </p>
            <Button title="Turn chaos on" onPress={() => changeChaos(true)} disabled={chaos === true} className="ml-0 disabled:bg-dominos-gray-500" />
            <Button title="Turn chaos off" onPress={() => changeChaos(false)} disabled={chaos === false} className="disabled:bg-dominos-gray-500" />
            {chaosError && <p className="text-dominos-red text-sm">{chaosError}</p>}
          </div>
        )}
        {tab === 'franchises' && (
        <>
        <div className="text-start py-8 px-4 sm:px-6 lg:px-8">
          <h3 className="text-jwt-brown text-xl">Franchises</h3>
          <div className="bg-neutral-100 overflow-clip my-4">
            <div className="flex flex-col">
              <div className="-m-1.5 overflow-x-auto">
                <div className="p-1.5 min-w-full inline-block align-middle">
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-dominos-gray-200">
                      <thead className="uppercase text-jwt-brown bg-dominos-sky border-b-2 border-dominos-blue">
                        <tr>
                          {['Franchise', 'Franchisee', 'Store', 'Revenue', 'Action'].map((header) => (
                            <th key={header} scope="col" className="px-6 py-3 text-center text-xs font-medium">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      {franchiseList.franchises.map((franchise, findex) => {
                        return (
                          <tbody key={findex} className="divide-y divide-dominos-gray-200">
                            <tr className="border-dominos-gray-500 border-t-2">
                              <td className="text-start px-2 whitespace-nowrap text-l font-mono text-dominos-blue">{franchise.name}</td>
                              <td className="text-start px-2 whitespace-nowrap text-sm font-normal text-dominos-gray-900" colSpan={3}>
                                {franchise.admins?.map((o) => o.name).join(', ')}
                              </td>
                              <td className="px-6 py-1 whitespace-nowrap text-end text-sm font-medium">
                                <button type="button" className="px-2 py-1 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-1 border-dominos-link text-dominos-link  hover:border-jwt-red hover:text-jwt-red" onClick={() => closeFranchise(franchise)}>
                                  <TrashIcon />
                                  Close
                                </button>
                              </td>
                            </tr>

                            {franchise.stores.map((store, sindex) => {
                              return (
                                <tr key={sindex} className="bg-neutral-100">
                                  <td className="text-end px-2 whitespace-nowrap text-sm text-dominos-gray-900" colSpan={3}>
                                    {store.name}
                                  </td>
                                  <td className="text-end px-2 whitespace-nowrap text-sm text-dominos-gray-900">{store.totalRevenue?.toLocaleString()} ₿</td>
                                  <td className="px-6 py-1 whitespace-nowrap text-end text-sm font-medium">
                                    <button type="button" className="px-2 py-1 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-1 border-dominos-link text-dominos-link hover:border-jwt-red hover:text-jwt-red" onClick={() => closeStore(franchise, store)}>
                                      <TrashIcon />
                                      Close
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        );
                      })}
                      <tfoot>
                        <tr>
                          <td className="px-1 py-1">
                            <input type="text" ref={filterFranchiseRef} name="filterFranchise" placeholder="Filter franchises" className="px-2 py-1 text-sm border border-dominos-gray-200 rounded-lg" />
                            <button type="submit" className="ml-2 px-2 py-1 text-sm font-semibold rounded-lg border border-dominos-link text-dominos-link hover:border-jwt-red hover:text-jwt-red" onClick={filterFranchises}>
                              Submit
                            </button>
                          </td>
                          <td colSpan={4} className="text-end text-sm font-medium">
                            <button className="w-12 p-1 text-sm font-semibold rounded-lg border border-transparent bg-white text-grey border-grey m-1 hover:bg-dominos-sky disabled:bg-dominos-gray-200 " onClick={() => setFranchisePage(franchisePage - 1)} disabled={franchisePage <= 0}>
                              «
                            </button>
                            <button className="w-12 p-1 text-sm font-semibold rounded-lg border border-transparent bg-white text-grey border-grey m-1 hover:bg-dominos-sky disabled:bg-dominos-gray-200" onClick={() => setFranchisePage(franchisePage + 1)} disabled={!franchiseList.more}>
                              »
                            </button>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Button className="w-36 text-xs sm:text-sm sm:w-64" title="Add Franchise" onPress={createFranchise} />
        </div>
        </>
        )}
      </View>
    );
  }

  return response;
}
