
export const NAMESPACE_CONFIG = {
  'fastswitchapp-test': {
    kubeconfig: 'kube-config/kubeconfig-test.txt',
    namespace:  'fastswitchapp-test',
    logsDir:    'payconnect-logs/payconnect/test',
    path:       '/pod/test',
  },
  'fastswitchapp-sbx': {
    kubeconfig: 'kube-config/kubeconfig-sbx.txt',
    namespace:  'fastswitchapp-sbx',
    logsDir:    'payconnect-logs/payconnect/sandbox',
    path:       '/pod/sandbox',
  },
  'fastswitchapp-prod': {
    kubeconfig: 'kube-config/kubeconfig-sbx.txt',
    namespace:  'fastswitchapp-prod',
    logsDir:    'payconnect-logs/payconnect/prod',
    path:       '/pod/prod',
  },
  'rbgi-test': {
    kubeconfig: 'kube-config/kubeconfig-rbgi-test.txt',
    namespace:  'rbgtest',
    logsDir:    'payconnect-logs/rbgi/test',
    path:       '/pod/rbgi-test',
  },
  'rbgi-sbx': {
    kubeconfig: 'kube-config/kubeconfig-rbgi-sbx.txt',
    namespace:  'rbgsbx',
    logsDir:    'payconnect-logs/rbgi/sandbox',
    path:       '/pod/rbgi-sbx',
  },
};

export const DEFAULT_NS = 'fastswitchapp-test';

export const DIR_SWITCH_LOG = '/usr/src/app/logs/switch.log';
