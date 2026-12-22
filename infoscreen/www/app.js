'use strict';

const $ = (id) => document.getElementById(id);
const setText = (id, value) => { $(id).textContent = value; };
const setStyle = (node, property, value) => { node.style[property] = value; };

function fmtBytes(n) {
	if (n == null) return ['--', ''];
	const u = ['B', 'KB', 'MB', 'GB', 'TB'];
	let i = 0;
	while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
	return [n >= 100 || i == 0 ? n.toFixed(0) : n.toFixed(1), u[i]];
}

function usage(id, used, total) {
	const bar = $(id + '-bar');
	if (used == null || !total) { setText(id, '--'); setStyle(bar, 'width', '0%'); return; }
	const pct = Math.min(100, Math.round(used / total * 100));
	const [u, uu] = fmtBytes(used), [tt, tu] = fmtBytes(total);
	setText(id, `${u} ${uu} / ${tt} ${tu} · ${pct}%`);
	if (bar) {
		setStyle(bar, 'width', pct + '%');
		setStyle(bar, 'background', pct >= 90 ? 'var(--poor)' : pct >= 75 ? 'var(--fair)' : 'var(--good)');
	}
}

const chargeLabels = {
	Charging: '充电中',
	Discharging: '使用电池',
	Full: '已充满',
	'Not charging': '未充电',
};
const temperatureLabels = {
	cpu: 'CPU', soc: 'SoC', gpu: 'GPU', lte: '4G 基带',
	nr: '5G 基带', mm: '多媒体', board: '主板', pa: '射频功放',
};

function render(status) {
	const battery = status.battery;
	const capacity = battery.capacity == null ? '--' : battery.capacity + '%';
	const charging = battery.status === 'Charging';
	const bar = $('bar-bat');
	bar.querySelector('b').style.transform = 'scaleX(' + (battery.capacity ?? 0) / 100 + ')';
	bar.classList.toggle('low', battery.capacity != null && battery.capacity <= 15 && !charging);
	bar.classList.toggle('charging', charging);
	setText('bar-batpct', capacity);
	setText('bar-clock', status.clock);
	setText('ov-bat', [
		capacity,
		chargeLabels[battery.status],
		battery.temperature == null ? null : battery.temperature.toFixed(1) + ' °C',
	].filter(Boolean).join(' · '));
	setText('ov-power', [
		battery.current_ma == null ? '--' : (battery.current_ma > 0 ? '+' : '') + battery.current_ma + ' mA',
		battery.voltage_mv == null ? null : (battery.voltage_mv / 1000).toFixed(2) + ' V',
	].filter(Boolean).join(' · '));

	usage('ov-mem', status.memory.used, status.memory.total);
	usage('ov-disk', status.disk.used, status.disk.total);

	const temperatures = $('ov-temps');
	temperatures.replaceChildren();
	for (const [name, value] of Object.entries(status.temperatures)) {
		const row = document.createElement('div');
		row.className = 'temperature';
		const label = document.createElement('span');
		label.className = 'label';
		label.textContent = temperatureLabels[name];
		const reading = document.createElement('span');
		reading.className = 'value';
		reading.textContent = value.toFixed(1) + ' °C';
		row.append(label, reading);
		temperatures.append(row);
	}
	temperatures.hidden = !temperatures.childElementCount;
}

async function refresh() {
	try {
		const response = await fetch('/api/status', { cache: 'no-store' });
		if (!response.ok) throw new Error('HTTP ' + response.status);
		render(await response.json());
		$('status-error').hidden = true;
	} catch (error) {
		$('status-error').hidden = false;
		console.error(error);
	} finally {
		setTimeout(refresh, 2000);
	}
}

refresh();
