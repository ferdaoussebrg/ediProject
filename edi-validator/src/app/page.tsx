"use client";

import Link from 'next/link';
import { FileCode2, Upload, Sparkles, GitCompare } from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      title: 'EDI Validator',
      description: 'Validate 850/875/810/856/855 transactions with AI-powered analysis',
      icon: FileCode2,
      href: '/validator',
      color: 'blue',
      status: 'Active'
    },
    {
      title: 'Guideline Processor',
      description: 'Upload implementation guidelines and extract mandatory segments automatically',
      icon: Upload,
      href: '/guidelines',
      color: 'purple',
      status: 'Coming Soon'
    },
    {
      title: 'AI Validator',
      description: 'Compare guideline, incoming data, and NetSuite data with AI suggestions',
      icon: Sparkles,
      href: '/ai-validator',
      color: 'green',
      status: 'Coming Soon'
    },
    {
      title: 'SO Generator',
      description: 'Generate Sales Orders from 850/875 purchase order files',
      icon: GitCompare,
      href: '/so-generator',
      color: 'yellow',
      status: 'Coming Soon'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'border-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/10',
      purple: 'border-[var(--accent-purple)] hover:bg-[var(--accent-purple)]/10',
      green: 'border-[var(--accent-green)] hover:bg-[var(--accent-green)]/10',
      yellow: 'border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow)]/10'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getIconColor = (color: string) => {
    const colors = {
      blue: 'var(--accent-blue)',
      purple: 'var(--accent-purple)',
      green: 'var(--accent-green)',
      yellow: 'var(--accent-yellow)'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header className="border-b" style={{
        borderColor: 'var(--border-default)',
        background: 'var(--bg-secondary)'
      }}>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <FileCode2 size={32} style={{ color: 'var(--accent-blue)' }} />
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                EDI Processing Suite
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Professional EDI validation and processing tools
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12 animate-fade-in">
          <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            Welcome to EDI Suite
          </h2>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            Comprehensive tools for EDI validation, guideline processing, and AI-powered analysis
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            const isActive = feature.status === 'Active';

            return (
              <Link
                key={idx}
                href={isActive ? feature.href : '#'}
                className={`
                  block p-6 rounded-lg border-2 transition-all duration-200
                  ${isActive ? 'hover-lift cursor-pointer' : 'opacity-60 cursor-not-allowed'}
                  ${getColorClasses(feature.color)}
                  animate-fade-in
                `}
                style={{
                  background: 'var(--bg-secondary)',
                  borderColor: 'var(--border-default)',
                  animationDelay: `${idx * 0.1}s`
                }}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg" style={{
                    background: 'var(--bg-tertiary)'
                  }}>
                    <Icon size={28} style={{ color: getIconColor(feature.color) }} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                        {feature.title}
                      </h3>
                      <span
                        className="text-xs px-2 py-1 rounded font-mono"
                        style={{
                          background: isActive ? 'var(--success)' : 'var(--bg-tertiary)',
                          color: isActive ? 'white' : 'var(--text-secondary)'
                        }}
                      >
                        {feature.status}
                      </span>
                    </div>

                    <p style={{ color: 'var(--text-secondary)' }}>
                      {feature.description}
                    </p>

                    {isActive && (
                      <div className="mt-4 flex items-center gap-2 text-sm font-mono"
                        style={{ color: getIconColor(feature.color) }}
                      >
                        Open tool →
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-lg" style={{ background: 'var(--bg-secondary)', borderLeft: '4px solid var(--accent-blue)' }}>
            <div className="text-3xl font-bold mb-2" style={{ color: 'var(--accent-blue)' }}>
              5
            </div>
            <div className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
              Supported Transaction Types
            </div>
          </div>

          <div className="p-6 rounded-lg" style={{ background: 'var(--bg-secondary)', borderLeft: '4px solid var(--accent-green)' }}>
            <div className="text-3xl font-bold mb-2" style={{ color: 'var(--accent-green)' }}>
              AI
            </div>
            <div className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
              Powered Analysis
            </div>
          </div>

          <div className="p-6 rounded-lg" style={{ background: 'var(--bg-secondary)', borderLeft: '4px solid var(--accent-purple)' }}>
            <div className="text-3xl font-bold mb-2" style={{ color: 'var(--accent-purple)' }}>
              100%
            </div>
            <div className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
              Orderful Compatible
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}