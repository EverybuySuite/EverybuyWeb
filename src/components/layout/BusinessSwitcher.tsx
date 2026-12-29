import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/auth/auth-context';
import { SheetSelect } from '../ui/SheetSelect';
export function BusinessSwitcher() {
  const { businessId, businesses, me, selectBusiness, roleResolved } = useAuth();
  const navigate = useNavigate();
  return (
    <SheetSelect
      label="Business"
      ariaLabel="Switch business"
      value={businessId ?? ''}
      disabled={!roleResolved}
      placeholder="Select business"
      options={[
        ...businesses.map((b) => ({ value: b.id, label: b.name })),
        {
          value: '__create__',
          label: 'Create business',
          disabled: !me?.creationCap.canCreateBusiness,
          sublabel: me?.creationCap.canCreateBusiness
            ? undefined
            : 'You can own up to two businesses.',
        },
      ]}
      onChange={(id) => {
        if (id === '__create__') {
          void navigate('/businesses');
          return;
        }
        if (id === businessId) return;
        void selectBusiness(id).then(() => navigate('/inventory', { replace: true }));
      }}
    />
  );
}
