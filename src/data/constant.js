import dotenv from 'dotenv';
dotenv.config();

export const NAMESPACE_CONFIG = {
  'fastswitchapp-test': {
    kubeconfig: process.env.KUBEPATH_AM1_AKS_SBX,
    namespace:  'fastswitchapp-test',
    logsDir:    'payconnect-logs/payconnect/test',
    path:       '/pod/test',
	  url:        'https://rancher-sbx.am1-aks.apolloglobal.net', // Payconnect Test AM1-AKS (rancher-sbx)
  },
  'fastswitchapp-sbx': {
    kubeconfig: process.env.KUBEPATH_VM2_AKS,
    namespace:  'fastswitchapp-sbx',
    logsDir:    'payconnect-logs/payconnect/sandbox',
    path:       '/pod/sandbox',
	url: 'https://rancher.vm2-aks.apolloglobal.net', // Payconnect Sandbox VM2-AKS 
  },
  'fastswitchapp-prod': {
    kubeconfig: process.env.KUBEPATH_VM2_AKS,
    namespace:  'fastswitchapp-prod',
    logsDir:    'payconnect-logs/payconnect/prod',
    path:       '/pod/prod',
	  url: 'https://rancher.vm2-aks.apolloglobal.net', // Payconnect Production VM2-AKS 
  },
  'rbgtest': {
    kubeconfig: process.env.KUBEPATH_AM1_AKS,
    namespace:  'rbgtest',
    logsDir:    'payconnect-logs/rbgi/test',
    path:       '/pod/rbgi-test',
	  url: 'https://rancher.am1-aks.apolloglobal.net', // Payconnect RBGI Test AM1-ASK
  },
  'rbgsbx': {
    kubeconfig: process.env.KUBEPATH_AM1_AKS,
    namespace:  'rbgsbx',
    logsDir:    'payconnect-logs/rbgi/sandbox',
    path:       '/pod/rbgi-sbx',
	url: 'https://rancher.am1-aks.apolloglobal.net',// Payconnect RBGI Sandbox AM1-ASK
  },
};

export const DEFAULT_NS = 'fastswitchapp-test';
export const DIR_SWITCH_LOG = '/usr/src/app/logs/switch.log';