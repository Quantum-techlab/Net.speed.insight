export type NetworkInfo = {
  ip: string;
  isp: string;
  city: string;
  country: string;
  connectionType?: string;
};

export type TestResults = {
  id: string;
  timestamp: number;
  downloadSpeed: number; // in Mbps
  uploadSpeed: number; // in Mbps
  latency: number; // in ms
  jitter: number; // in ms
  networkInfo: NetworkInfo;
};

// Based on @m-lab/ndt7 Measurement object
export type SpeedMeasurement = {
  AppInfo: {
    ElapsedTime: number;
    NumBytes: number;
  },
  Origin: 'client' | 'server',
  Test: 'download' | 'upload',
  TCPInfo?: {
    State: number;
    BytesSent: number;

    BytesAcked: number;
    BytesReceived: number;
    MinRTT: number;
    RTT: number;
    RTTVar: number;
  };
  Bps?: number;
};

export type SpeedTestProgress = {
  type: 'download' | 'upload';
  speed: number; // in Mbps
}
