# Hardware test recipes

A quote shows what the vendor says. A test shows what happens. If you own one of the devices, one test from you is worth more than any quote in this repository.

These recipes say what to try and what to record. They do not prescribe code. Use the vendor's official sample app wherever one exists, so that the result reflects the SDK and not your own bug.

## What to submit

Use the [hardware report form](https://github.com/sonnypyo/caniglass/issues/new?template=hardware-test.yml) or open a pull request that adds a `tested` entry to the cell (format in [CONTRIBUTING.md](../CONTRIBUTING.md)) and put the evidence in the pull request description:

- device model, firmware version, companion app version, SDK version, phone model and OS
- what you did, in two or three lines
- what you observed, with a log excerpt, screenshot or short video
- the date

Remove anything personal from logs and screenshots first. A test that contradicts the vendor's docs is the most valuable kind. Report it exactly as observed.

## Meta Ray-Ban Display: the Web App probe

The fastest hardware check needs no code. This repository ships a small Web App that runs on the glasses, tries each web capability, and shows the result on the display.

Probe URL: <https://sonnypyo.github.io/caniglass/probe/>

1. Enable Developer Mode in the Meta AI app and load the probe URL as a Web App (see Meta's Web Apps setup guide).
2. Step through the six pages with the touchpad or the band. On the Motion and Camera pages, press each test button and answer any permission prompt.
3. On the last page, record the display with the Meta AI app's display recording.
4. Attach the recording to a pull request, with your firmware and Meta AI app versions.

What it reports: viewport and screen size, pixel ratio, which web APIs exist, motion event rate and which values are filled in, battery, whether camera and microphone requests are granted or which error they return, whether speech synthesis fires its events, and which input events the page receives.

What it cannot tell you: anything about the phone-side Device Access Toolkit, how readable the display is in daylight, or whether you heard the speech. Write those down yourself.

The probe runs entirely on the device and sends nothing anywhere. It has been checked in desktop Chrome at 600 x 600. It has not been run on glasses yet, so treat odd results as possibly the probe's fault and say so in your report.

## Meta glasses (Ray-Ban Meta, Meta Ray-Ban Display)

Use the official sample apps in [meta-wearables-dat-ios](https://github.com/meta/meta-wearables-dat-ios) or [meta-wearables-dat-android](https://github.com/meta/meta-wearables-dat-android).

| Question | Try | Record |
| --- | --- | --- |
| Getting access | Enable Developer Mode in the Meta AI app from your country and account. | Whether it worked, your country, and whether account verification was asked for. |
| Live camera frames | Start a stream at the highest resolution and 30 fps and let it run for a few minutes. | The frame size and frame rate your app actually receives, and whether they step down over time. |
| High-resolution photo | Capture a standalone photo at the largest size. | Pixel dimensions and format of the file your app receives, and how long it took. |
| Microphone audio | Record from the glasses microphones through your phone's Bluetooth input. | Sample rate and channel count of the recording. |
| Speaker output | Play audio from your app while the glasses are connected. | Whether it plays through the glasses, and any delay you notice. |
| Touch and buttons | During a session, tap the glasses, take them off, fold them, press the capture button. | Which of these your app is told about, and how. |
| Head motion | Request motion data if your SDK version exposes it. | Whether data arrives on your model, and roughly how often. |
| Draw on the display (Display model) | Show a layout from a phone app, and load a Web App from a public HTTPS URL. | A capture made with the Meta AI app's display recording, and anything that did not render as expected. |
| Test without hardware | Run the same flow with the Mock Device Kit or the Web App simulator. | Anything that behaved differently from the real glasses. |

## Even G2

Use a template from the Even Hub quickstart.

| Question | Try | Record |
| --- | --- | --- |
| Draw on the display | Render text, a list and an image container. | A photo through the lens next to the simulator window for the same page. |
| Microphone audio | Capture audio from the glasses source. | Sample rate, and how long capture runs before it stops by itself. |
| Head motion | Log the IMU system events. | What data the events carry and how often they arrive. |
| Runs on the glasses | Lock the phone or background the Even app while your plugin is updating the display. | What keeps running and what stops, with phone OS and app version. |

## Mentra Live

Use the [Bluetooth SDK starter kit](https://github.com/Mentra-Community/Mentra-Bluetooth-SDK-Starter-Kit) and the [camera guide](https://docs.mentraglass.com/bluetooth-sdk/camera-streaming.md). Keep compression and delivery method fixed when comparing sizes. Use a blank test card and share only redacted logs.

| Question | Try | Record |
| --- | --- | --- |
| Live camera frames | Start a stream. | Resolution and frame rate that arrive, and which transport you used. |
| High-resolution photo | Request one photo per size (`low`, `medium`, `high`, `max`). | Compare the received JPEG dimensions with `resolvedConfig` when available. Include transfer method and any fallback. |
| Head motion | Watch for head-up events and look for any raw motion data. | What arrives. |

## Brilliant Labs Halo

Use the [Lua API reference](https://github.com/brilliantlabsAR/docs/blob/main/halo/halo-sdk-lua.md) and a host connected to Halo. Record the firmware and host SDK versions. For camera tests, aim at a plain test card and share only metadata.

| Question | Try | Record |
| --- | --- | --- |
| Draw on the display | Run the Lua snippet below. | Where the text appears and whether it is clipped through the lens. |
| Touch and buttons | Press the button once after the host receives `ready`. | Number and contents of packets received by the host. A second press should produce no further packet from this callback. |
| Head motion | Read `frame.imu.direction()` at rest and again after tilting the glasses. | Which fields change, and the values before and after. |
| Camera photo | Capture one JPEG using the camera example in the Lua reference. | Pixel dimensions, quality setting and time until the complete JPEG reaches the host. |

```lua
frame.display.text('Halo test', 50, 50, 0xFFFFFF)
frame.button.single(function()
    frame.bluetooth.send('pressed')
    frame.button.single(nil)
end)
print('ready')
```

For the open **live camera frames** question, include an official streaming API link and host timestamps for multiple frames from one stream. Sending one JPEG in several Bluetooth packets measures photo transfer. Repeated individual captures should be reported as such.

### Optional emulator check

To check the example before using a device, save the snippet above as `main.lua` in a new directory. Install [halo-emulator](https://pypi.org/project/halo-emulator/) in a virtual environment and run this Python code in the same directory. This checks the script only. Keep simulator results out of the `tested` field.

```python
from threading import Event
from halo_emulator import HaloEmulator

ready = Event()

def on_print(message):
    if message == 'ready':
        ready.set()

with HaloEmulator(print_handler=on_print) as emu:
    emu.load_directory('.')
    emu.start()
    if not ready.wait(timeout=3.0):
        raise RuntimeError('Lua callback was not registered')
    emu.inject_button_single()
    emu.wait(timeout=3.0)
    assert not emu.is_running()
    assert emu.get_bluetooth_sent() == [b'pressed']
    assert emu.get_framebuffer().convert('RGB').getbbox()
```

## Other devices

Add a section here in the same pull request that adds the device.
