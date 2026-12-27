// SYS.SCAN Web Entry Point — React Native to HTML bridge
// No build step required, loads React from CDN

var React = window.React;
var h = React.createElement;

// ==================== Colors & Spacing ====================
var COLORS = {
  bg: '#0a0a1a',
  bgSecondary: '#0f0f2a',
  bgTertiary: '#1a1a3a',
  text: '#ffffff',
  textSecondary: '#a0a0c0',
  textMuted: '#606080',
  accent: '#00ff88',
  accentDanger: '#ff4444',
  accentWarning: '#ffaa00',
  border: '#2a2a4a'
};
var SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
var FONT_SIZES = {
  micro: 10, small: 12, medium: 14, large: 18,
  xlarge: 24, xxlarge: 32
};

// ==================== React Native Component Mappings ====================

function makeStyle(rnStyle) {
  if (!rnStyle) return {};
  var s = {};
  if (Array.isArray(rnStyle)) {
    rnStyle.forEach(function(x) {
      if (typeof x === 'object') Object.assign(s, x);
    });
  } else if (typeof rnStyle === 'object') {
    s = Object.assign({}, rnStyle);
  }
  // Normalize CSS
  var css = {};
  for (var key in s) {
    if (s.hasOwnProperty(key)) {
      var val = s[key];
      if (typeof val === 'number') {
        if (key === 'flex' || key === 'zIndex') css[key] = val;
        else css[key.replace(/([A-Z])/g, '-$1').toLowerCase()] = val + 'px';
      } else {
        css[key.replace(/([A-Z])/g, '-$1').toLowerCase()] = String(val);
      }
    }
  }
  // Layout normalization
  if (s.flex) css['display'] = 'flex';
  if (s.flexDirection) css['flex-direction'] = s.flexDirection.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (s.alignItems) css['align-items'] = s.alignItems.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (s.justifyContent) css['justify-content'] = s.justifyContent.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (s.overflow) css['overflow'] = s.overflow.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (s.textAlign) css['text-align'] = s.textAlign.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (s.textTransform) css['text-transform'] = s.textTransform.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (s.fontFamily) css['font-family'] = s.fontFamily.replace(/([A-Z])/g, '-$1').toLowerCase();
  return css;
}

// View
function View(props) {
  var s = makeStyle(props.style);
  if (!s.height && props.style && (typeof props.style === 'object' || Array.isArray(props.style)) && props.style.flex) s.height = '100%';
  return h('div', Object.assign({}, props, { style: s }));
}
// Text
function Text(props) {
  var s = makeStyle(props.style);
  return h('span', Object.assign({}, props, { style: s }));
}
// ScrollView
function ScrollView(props) {
  var s = makeStyle(props.style);
  Object.assign(s, { 'overflow-y': 'auto', 'flex': 1 });
  return h('div', Object.assign({}, props, { style: s }));
}
// SafeAreaView
function SafeAreaView(props) {
  var s = makeStyle(props.style);
  s['padding-top'] = '20px';
  s['height'] = '100%';
  return h('div', Object.assign({}, props, { style: s }));
}
// TouchableOpacity
function TouchableOpacity(props) {
  var s = makeStyle(props.style);
  s['cursor'] = 'pointer';
  return h('div', Object.assign({}, props, {
    style: s,
    onClick: props.onPress,
    children: props.children
  }));
}
// TextInput
function TextInput(props) {
  var s = makeStyle(props.style);
  return h('input', Object.assign({}, props, {
    style: s,
    value: props.value || '',
    onChange: function(e) { if (props.onChange) props.onChange(e.target.value); },
    placeholder: props.placeholder || '',
    placeholderStyle: props.placeholderTextColor ? { color: props.placeholderTextColor } : undefined,
    multiline: props.multiline || false,
    rows: props.multiline ? 4 : undefined
  }));
}
// Image
function Image(props) {
  var s = makeStyle(props.style);
  var src = '';
  if (props.source) {
    src = props.source.uri || props.source.url || '';
  }
  return h('img', Object.assign({}, props, {
    style: s,
    src: src,
    onError: function() { if (props.onError) props.onError({ nativeEvent: { error: true } }); }
  }));
}

// ==================== Utilities ====================

function getMockItems(count) {
  var formats = ['vinyl','cd','dvd','blue-ray','betamax'];
  var genres = ['electronic','rock','jazz','classical','hip-hop','pop','metal','ambient'];
  var items = [];
  for (var i = 0; i < count; i++) {
    items.push({
      id: 'item-' + i,
      title: 'Media Item ' + (i + 1),
      artist: 'Artist ' + ((i % 8) + 1),
      format: formats[i % formats.length],
      genre: genres[i % genres.length],
      year: 2000 + (i % 25),
      coverUrl: 'https://picsum.photos/200/200?random=' + i,
      scanDate: new Date(2024, 11, 15 - i).toISOString(),
      status: i % 3 === 0 ? 'pending' : 'completed',
      tags: ['tag1', 'tag2'].slice(0, i % 2 + 1)
    });
  }
  return items;
}

// ==================== Screen: Library ====================

function LibraryScreen(props) {
  var _useState = React.useState('all'),
      activeFilter = _useState[0],
      setActiveFilter = _useState[1];
  var _useState2 = React.useState(function() { return getMockItems(12); }),
      libraryItems = _useState2[0];

  var filtered = activeFilter === 'all' ? libraryItems : libraryItems.filter(function(it) { return it.format === activeFilter; });

  return h(SafeAreaView, { style: { flex: 1, 'background-color': COLORS.bg } },
    // Header
    h(View, { style: {
      'flex-direction': 'row', 'justify-content': 'space-between', 'align-items': 'center',
      'padding-horizontal': SPACING.md, 'padding-vertical': SPACING.sm,
      'border-bottom-width': 1, 'border-bottom-color': COLORS.border, 'background-color': COLORS.bgSecondary
    }},
      h(Text, { style: {
        'font-family': 'monospace', 'font-size': FONT_SIZES.small, 'color': COLORS.accent,
        'letter-spacing': 3, 'font-weight': '700'
      }}, 'DIGITAL SHELF')
    ),
    // Sub-header
    h(View, { style: {
      'padding-horizontal': SPACING.md, 'padding-vertical': SPACING.xs,
      'border-bottom-width': 1, 'border-bottom-color': COLORS.bgTertiary, 'background-color': COLORS.bgSecondary
    }},
      h(Text, { style: {
        'font-family': 'monospace', 'font-size': FONT_SIZES.micro,
        'color': COLORS.textMuted, 'letter-spacing': 1
      }}, String(libraryItems.length) + ' SCANNED ITEMS')
    ),
    // Filter bar
    h(View, { style: { 'flex-direction': 'row', 'flex-wrap': 'wrap', gap: '8px', padding: SPACING.md } },
      ['all','vinyl','cd','dvd','blue-ray'].map(function(fmt) {
        return h(TouchableOpacity, {
          key: fmt,
          style: {
            'padding-horizontal': SPACING.md, 'padding-vertical': SPACING.xs,
            'border-radius': 16,
            'background-color': activeFilter === fmt ? COLORS.accent : COLORS.bgTertiary
          },
          onPress: function() { setActiveFilter(fmt); }
        },
          h(Text, { style: {
            'font-family': 'monospace', 'font-size': FONT_SIZES.micro,
            'color': activeFilter === fmt ? COLORS.bg : COLORS.textSecondary,
            'text-transform': 'uppercase', 'letter-spacing': 1
          }}, fmt)
        );
      })
    ),
    // Media grid
    h(ScrollView, { style: { flex: 1 }, showsVerticalScrollIndicator: false },
      h(View, { style: { 'flex-direction': 'row', 'flex-wrap': 'wrap', padding: SPACING.sm, gap: '12px' } },
        filtered.map(function(item) {
          return h(TouchableOpacity, {
            key: item.id,
            style: { width: '45%', aspectRatio: 1, 'border-radius': 8, overflow: 'hidden', 'background-color': COLORS.bgSecondary },
            onPress: props.onSelectItem ? function() { props.onSelectItem(item); } : undefined
          },
            h(Image, { source: { uri: item.coverUrl }, style: { width: '100%', height: '70%' }, onError: function() {} }),
            h(View, { style: { padding: SPACING.xs } },
              h(Text, { style: {
                'font-family': 'monospace', 'font-size': FONT_SIZES.micro, 'color': COLORS.text,
                'overflow': 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap'
              }}, item.title)
            )
          );
        })
      )
    )
  );
}

// ==================== Screen: Payload ====================

function PayloadScreen(props) {
  var _useState3 = React.useState(''), title = _useState3[0], setTitle = _useState3[1];
  var _useState4 = React.useState(''), desc = _useState4[0], setDesc = _useState4[1];
  var _useState5 = React.useState(''), notes = _useState5[0], setNotes = _useState5[1];

  return h(SafeAreaView, { style: { flex: 1, 'background-color': COLORS.bg } },
    h(View, { style: {
      'flex-direction': 'row', 'align-items': 'center',
      'padding-horizontal': SPACING.md, 'padding-vertical': SPACING.sm,
      'border-bottom-width': 1, 'border-bottom-color': COLORS.border, 'background-color': COLORS.bgSecondary
    }},
      h(TouchableOpacity, {
        style: { 'margin-right': SPACING.md },
        onPress: function() { if (props.onBack) props.onBack(); }
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.medium, 'color': COLORS.accentDanger
        }}, '✕')
      ),
      h(Text, { style: {
        'font-family': 'monospace', 'font-size': FONT_SIZES.medium, 'color': COLORS.accent,
        'letter-spacing': 2, 'font-weight': '700'
      }}, 'PAYLOAD')
    ),
    h(ScrollView, { style: { flex: 1, padding: SPACING.md } },
      // Title
      h(View, { style: { 'margin-bottom': SPACING.md } },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small,
          'color': COLORS.textSecondary, 'margin-bottom': SPACING.xs, 'letter-spacing': 1
        }}, 'TITLE'),
        h(TextInput, {
          style: {
            'background-color': COLORS.bgSecondary, 'border-color': COLORS.border,
            'border-width': 1, 'border-radius': 8, padding: SPACING.md,
            color: COLORS.text, 'font-family': 'monospace', 'font-size': FONT_SIZES.medium
          },
          value: title, onChange: setTitle,
          placeholder: 'Enter title...', placeholderTextColor: COLORS.textMuted
        })
      ),
      // Description
      h(View, { style: { 'margin-bottom': SPACING.md } },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small,
          'color': COLORS.textSecondary, 'margin-bottom': SPACING.xs, 'letter-spacing': 1
        }}, 'DESCRIPTION'),
        h(TextInput, {
          style: {
            'background-color': COLORS.bgSecondary, 'border-color': COLORS.border,
            'border-width': 1, 'border-radius': 8, padding: SPACING.md,
            color: COLORS.text, 'font-family': 'monospace', 'font-size': FONT_SIZES.medium,
            minHeight: 80
          },
          value: desc, onChange: setDesc, multiline: true,
          placeholder: 'Enter description...', placeholderTextColor: COLORS.textMuted
        })
      ),
      // Notes
      h(View, { style: { 'margin-bottom': SPACING.md } },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small,
          'color': COLORS.textSecondary, 'margin-bottom': SPACING.xs, 'letter-spacing': 1
        }}, 'NOTES'),
        h(TextInput, {
          style: {
            'background-color': COLORS.bgSecondary, 'border-color': COLORS.border,
            'border-width': 1, 'border-radius': 8, padding: SPACING.md,
            color: COLORS.text, 'font-family': 'monospace', 'font-size': FONT_SIZES.medium,
            minHeight: 120
          },
          value: notes, onChange: setNotes, multiline: true,
          placeholder: 'Enter notes...', placeholderTextColor: COLORS.textMuted
        })
      ),
      // Save button
      h(TouchableOpacity, {
        style: {
          'background-color': COLORS.accent, 'padding-vertical': SPACING.md,
          'border-radius': 8, 'align-items': 'center', 'margin-top': SPACING.sm
        },
        onPress: function() {}
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.medium,
          'color': COLORS.bg, 'font-weight': '700', 'letter-spacing': 2
        }}, 'SAVE')
      )
    )
  );
}

// ==================== Screen: Camera ====================

function CameraScreen(props) {
  return h(SafeAreaView, { style: { flex: 1, 'background-color': COLORS.bg } },
    h(View, { style: {
      flex: 1, 'align-items': 'center', 'justify-content': 'center',
      'border-bottom-width': 1, 'border-bottom-color': COLORS.border
    }},
      h(Text, { style: {
        'font-family': 'monospace', 'font-size': FONT_SIZES.large,
        'color': COLORS.accent, 'letter-spacing': 3, 'margin-bottom': SPACING.md
      }}, '◉ SCAN VIEW'),
      h(Text, { style: {
        'font-family': 'monospace', 'font-size': FONT_SIZES.small,
        'color': COLORS.textMuted, 'margin-bottom': SPACING.lg
      }}, 'Camera preview unavailable in browser'),
      h(TouchableOpacity, {
        style: { width: 80, height: 80, 'border-radius': 40,
          'background-color': COLORS.accent, 'align-items': 'center', 'justify-content': 'center'
        },
        onPress: function() {}
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.xlarge,
          'color': COLORS.bg, 'font-weight': '700'
        }}, '📷')
      )
    ),
    h(View, { style: { 'flex-direction': 'row', padding: SPACING.md, gap: SPACING.md } },
      h(TouchableOpacity, {
        style: { flex: 1, 'padding-vertical': SPACING.md, 'align-items': 'center',
          'background-color': COLORS.bgSecondary, 'border-radius': 8
        },
        onPress: function() { if (props.onBack) props.onBack(); }
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small, 'color': COLORS.textSecondary
        }}, 'BACK')
      ),
      h(TouchableOpacity, {
        style: { flex: 1, 'padding-vertical': SPACING.md, 'align-items': 'center',
          'background-color': COLORS.accent, 'border-radius': 8
        },
        onPress: function() {}
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small,
          'color': COLORS.bg, 'font-weight': '700'
        }}, 'CAPTURE')
      )
    )
  );
}

// ==================== Screen: Settings ====================

function SettingsScreen() {
  var _useState6 = React.useState(true), darkMode = _useState6[0], setDarkMode = _useState6[1];
  var _useState7 = React.useState(false), proMode = _useState7[0], setProMode = _useState7[1];

  return h(SafeAreaView, { style: { flex: 1, 'background-color': COLORS.bg } },
    h(View, { style: {
      'padding-horizontal': SPACING.md, 'padding-vertical': SPACING.sm,
      'border-bottom-width': 1, 'border-bottom-color': COLORS.border, 'background-color': COLORS.bgSecondary
    }},
      h(Text, { style: {
        'font-family': 'monospace', 'font-size': FONT_SIZES.small, 'color': COLORS.accent,
        'letter-spacing': 3, 'font-weight': '700'
      }}, 'SETTINGS')
    ),
    h(ScrollView, { style: { flex: 1, padding: SPACING.md } },
      // Dark Mode toggle
      h(View, { style: {
        'flex-direction': 'row', 'justify-content': 'space-between', 'align-items': 'center',
        'padding-vertical': SPACING.md, 'border-bottom-width': 1, 'border-bottom-color': COLORS.border
      }},
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.medium, 'color': COLORS.text
        }}, 'Dark Mode'),
        h(TouchableOpacity, {
          onPress: function() { setDarkMode(!darkMode); }
        },
          h(View, { style: {
            width: 50, height: 28, 'border-radius': 14,
            'background-color': darkMode ? COLORS.accent : COLORS.bgTertiary,
            'justify-content': darkMode ? 'flex-end' : 'flex-start',
            'align-items': 'center', padding: 2
          }},
            h(View, { style: {
              width: 24, height: 24, 'border-radius': 12,
              'background-color': COLORS.text,
              'margin-left': darkMode ? 0 : 'auto'
            }})
          )
        )
      ),
      // Pro Mode toggle
      h(View, { style: {
        'flex-direction': 'row', 'justify-content': 'space-between', 'align-items': 'center',
        'padding-vertical': SPACING.md, 'border-bottom-width': 1, 'border-bottom-color': COLORS.border
      }},
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.medium, 'color': COLORS.text
        }}, 'Pro Mode'),
        h(TouchableOpacity, {
          onPress: function() { setProMode(!proMode); }
        },
          h(View, { style: {
            width: 50, height: 28, 'border-radius': 14,
            'background-color': proMode ? COLORS.accentWarning : COLORS.bgTertiary,
            'justify-content': proMode ? 'flex-end' : 'flex-start',
            'align-items': 'center', padding: 2
          }},
            h(View, { style: {
              width: 24, height: 24, 'border-radius': 12,
              'background-color': COLORS.text,
              'margin-left': proMode ? 0 : 'auto'
            }})
          )
        )
      ),
      // Export
      h(TouchableOpacity, {
        style: { 'padding-vertical': SPACING.md, 'border-bottom-width': 1, 'border-bottom-color': COLORS.border },
        onPress: function() {}
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.medium, 'color': COLORS.text
        }}, 'Export Data')
      ),
      // Version
      h(TouchableOpacity, {
        style: { 'padding-vertical': SPACING.md }
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small, 'color': COLORS.textMuted
        }}, 'SYS.SCAN v0.1.0 — Web')
      )
    )
  );
}

// ==================== Tab Bar ====================

function TabBar(props) {
  var tabs = [
    { id: 'library', label: 'LIBRARY', icon: '📚' },
    { id: 'camera', label: 'SCAN', icon: '◉' },
    { id: 'payload', label: 'PAYLOAD', icon: '📦' },
    { id: 'settings', label: 'SETTINGS', icon: '⚙' }
  ];

  return h(View, { style: {
    'flex-direction': 'row', 'border-top-width': 1, 'border-top-color': COLORS.border,
    'background-color': COLORS.bgSecondary
  }},
    tabs.map(function(tab) {
      return h(TouchableOpacity, {
        key: tab.id,
        style: {
          flex: 1, 'padding-vertical': SPACING.sm, 'align-items': 'center',
          'border-bottom-width': 2,
          'border-bottom-color': props.activeTab === tab.id ? COLORS.accent : 'transparent'
        },
        onPress: function() { props.onTabPress(tab.id); }
      },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.large, 'margin-bottom': 2
        }}, tab.icon),
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.micro,
          'color': props.activeTab === tab.id ? COLORS.accent : COLORS.textMuted,
          'letter-spacing': 1, 'text-transform': 'uppercase'
        }}, tab.label)
      );
    })
  );
}

// ==================== Main App ====================

function App() {
  var _useState8 = React.useState('library'),
      activeTab = _useState8[0],
      setActiveTab = _useState8[1];

  var screens = {
    library: h(SafeAreaView, { style: { flex: 1, 'background-color': COLORS.bg } },
      h(View, { style: { flex: 1, 'align-items': 'center', 'justify-content': 'center' } },
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.xlarge,
          'color': COLORS.accent, 'letter-spacing': 4, 'margin-bottom': SPACING.sm
        }}, 'SYS.SCAN'),
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small,
          'color': COLORS.textMuted, 'letter-spacing': 2, 'margin-bottom': SPACING.xl
        }}, 'RECORD INVENTORY SYSTEM'),
        h(Text, { style: {
          'font-family': 'monospace', 'font-size': FONT_SIZES.small,
          'color': COLORS.accent, 'opacity': 0.6
        }}, 'Web Preview')
      )
    ),
    payload: h(PayloadScreen, { onBack: function() { setActiveTab('library'); } }),
    camera: h(CameraScreen, { onBack: function() { setActiveTab('library'); } }),
    settings: h(SettingsScreen)
  };

  return h(View, { style: { 'display': 'flex', 'flex-direction': 'column', height: '100vh', 'background-color': COLORS.bg } },
    h(View, { style: { flex: 1 } }, screens[activeTab]),
    h(TabBar, { activeTab: activeTab, onTabPress: setActiveTab })
  );
}

// Export for Expo's registerRootComponent
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { App: App, registerRootComponent: function(comp) { console.log('registerRootComponent:', comp ? comp.name : 'unknown'); } };
}

// ==================== React Render ====================

(function init() {
  var rootEl = document.getElementById('root');
  if (!rootEl) return;
  try {
    ReactDOM.render(React.createElement(App), rootEl);
    console.log('SYS.SCAN web app started successfully');
  } catch (err) {
    console.error('SYS.SCAN render error:', err);
    rootEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#0a0a1a;color:#ff4444;font-family:monospace;"><pre>' + String(err) + '</pre></div>';
  }
})();
