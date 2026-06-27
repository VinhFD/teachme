module.exports = {
  apps: [
    {
      name: 'teachme',
      cwd: '/root/VINH/teachme',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 6001,
      },
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      watch: false,
    },
  ],
};
